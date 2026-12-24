using System;
using Microsoft.UI.Xaml;

namespace LiteDS.Icons.Tests;

public partial class App : Application
{
    private Window? window;

    public App()
    {
        InitializeComponent();
        UnhandledException += (_, e) => Fail(e.Exception);
    }

    internal static void Fail(Exception error)
    {
        Console.Error.WriteLine(error);
        Environment.Exit(1);
    }

    protected override void OnLaunched(LaunchActivatedEventArgs args)
    {
        window = new MainWindow();
        window.Activate();
    }
}
