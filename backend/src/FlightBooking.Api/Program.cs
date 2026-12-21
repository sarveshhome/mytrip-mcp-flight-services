using System.Text;
using System.Threading.RateLimiting;
using FlightBooking.Application.Interfaces;
using FlightBooking.Application.Services;
using FlightBooking.Domain.Interfaces;
using FlightBooking.Infrastructure.ExternalServices;
using FlightBooking.Infrastructure.Persistence;
using FlightBooking.Infrastructure.Repositories;
using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.AspNetCore.RateLimiting;
using Microsoft.EntityFrameworkCore;
using Microsoft.IdentityModel.Tokens;
using Microsoft.OpenApi.Models;
using Serilog;

var builder = WebApplication.CreateBuilder(args);

// 1. Observability: Serilog structured logging
Log.Logger = new LoggerConfiguration()
    .WriteTo.Console()
    .Enrich.FromLogContext()
    .CreateLogger();
builder.Host.UseSerilog();

// 2. Database (SQLite for zero-config dev; swap to UseNpgsql for PostgreSQL)
builder.Services.AddDbContext<AppDbContext>(opt =>
    opt.UseSqlite(builder.Configuration.GetConnectionString("Default") ?? "Data Source=flightbooking.db"));

// 3. Clean Architecture DI
builder.Services.AddScoped<IBookingRepository, BookingRepository>();
builder.Services.AddScoped<FlightAppService>();
builder.Services.AddScoped<BookingService>();
builder.Services.AddHttpClient<IAgentClient, PythonAgentClient>(c =>
{
    c.BaseAddress = new Uri(builder.Configuration["Agent:BaseUrl"] ?? "http://localhost:8001");
    c.Timeout = TimeSpan.FromSeconds(30);
});

// 4. Security: JWT Authentication
var jwtKey = builder.Configuration["Jwt:Key"] ?? "SuperSecretEnterpriseKey_ChangeInProd_32Chars!";
builder.Services.AddAuthentication(JwtBearerDefaults.AuthenticationScheme)
    .AddJwtBearer(opt =>
    {
        opt.TokenValidationParameters = new TokenValidationParameters
        {
            ValidateIssuer = true,
            ValidateAudience = true,
            ValidateLifetime = true,
            ValidateIssuerSigningKey = true,
            ValidIssuer = builder.Configuration["Jwt:Issuer"] ?? "mytripMCP",
            ValidAudience = builder.Configuration["Jwt:Audience"] ?? "mytripUsers",
            IssuerSigningKey = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(jwtKey))
        };
    });

// 5. Security: Rate Limiting & CORS
builder.Services.AddRateLimiter(options =>
{
    options.AddFixedWindowLimiter("fixed", opt =>
    {
        opt.PermitLimit = 60;
        opt.Window = TimeSpan.FromMinutes(1);
        opt.QueueLimit = 2;
    });
});
builder.Services.AddCors(o => o.AddPolicy("Frontend", p =>
    p.WithOrigins("http://localhost:5173").AllowAnyHeader().AllowAnyMethod()));

builder.Services.AddControllers();
builder.Services.AddEndpointsApiExplorer();
builder.Services.AddSwaggerGen(c =>
{
    c.AddSecurityDefinition("Bearer", new OpenApiSecurityScheme
    {
        Type = SecuritySchemeType.Http, Scheme = "bearer", BearerFormat = "JWT"
    });
});

var app = builder.Build();

// Auto-migrate / Ensure DB
using (var scope = app.Services.CreateScope())
{
    var db = scope.ServiceProvider.GetRequiredService<AppDbContext>();
    db.Database.EnsureCreated();
}

// Correlation ID middleware
app.Use(async (ctx, next) =>
{
    var corrId = ctx.Request.Headers["X-Correlation-ID"].FirstOrDefault() ?? Guid.NewGuid().ToString();
    ctx.Items["CorrelationId"] = corrId;
    ctx.Response.Headers["X-Correlation-ID"] = corrId;
    await next();
});

app.UseMiddleware<FlightBooking.Api.Middleware.ExceptionHandlingMiddleware>();
app.UseSerilogRequestLogging();
app.UseSwagger();
app.UseSwaggerUI();
app.UseCors("Frontend");
app.UseRateLimiter();
app.UseAuthentication();
app.UseAuthorization();
app.MapControllers();

app.Run();