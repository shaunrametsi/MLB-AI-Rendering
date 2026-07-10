var builder = WebApplication.CreateBuilder(args);

// Add services to the container.
builder.Services.AddControllersWithViews();

var app = builder.Build();

// Configure the HTTP request pipeline.
if (!app.Environment.IsDevelopment())
{
    app.UseExceptionHandler("/Home/Error");
    // The default HSTS value is 30 days. You may want to change this for production scenarios, see https://aka.ms/aspnetcore-hsts.
    app.UseHsts();
}

//builder.Services.AddHttpClient("FalApiClient", (provider, client) =>
//{
//    var config = provider.GetRequiredService<IConfiguration>();
//    var apiKey = config["FalAi:ApiKey"];

//    client.BaseAddress = new Uri("https://fal.run");
//    client.DefaultRequestHeaders.Add("Authorization", $"Key {apiKey}");
//    client.DefaultRequestHeaders.Add("Accept", "application/json");
//});

app.UseHttpsRedirection();
app.UseStaticFiles();

app.UseRouting();

app.UseAuthorization();

app.MapControllerRoute(
    name: "default",
    pattern: "{controller=Home}/{action=Index}/{id?}");


var port = Environment.GetEnvironmentVariable("PORT");

if (!string.IsNullOrEmpty(port))
{
    app.Urls.Add($"http://*:{port}");
}

app.Run();
