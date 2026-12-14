using System;
using System.IO;
using System.Drawing;
using System.Windows.Forms;
using System.Reflection;
using System.Threading.Tasks;
using Microsoft.Web.WebView2.Core;
using Microsoft.Web.WebView2.WinForms;

[assembly: AssemblyTitle("别再直译！")]
[assembly: AssemblyProduct("Chinglish Panic!")]
[assembly: AssemblyVersion("2.0.0.0")]
[assembly: AssemblyFileVersion("2.0.0.0")]

internal sealed class Studio : Form {
    readonly WebView2 player = new WebView2();
    readonly string root = AppDomain.CurrentDomain.BaseDirectory;
    readonly bool smoke;
    bool full;
    Rectangle normal;
    FormWindowState previous;
    const string url = "https://radio.example/index.html";

    [STAThread]
    static int Main(string[] args) {
        Application.EnableVisualStyles();
        Application.SetCompatibleTextRenderingDefault(false);
        Application.Run(new Studio(args.Length == 1 && args[0] == "--smoke"));
        return Environment.ExitCode;
    }

    Studio(bool test) {
        smoke = test;
        Text = "别再直译！  Chinglish Panic!";
        Icon = Icon.ExtractAssociatedIcon(Application.ExecutablePath);
        StartPosition = FormStartPosition.CenterScreen;
        BackColor = Color.FromArgb(16,25,51);
        MinimumSize = new Size(800,490);
        var area = Screen.PrimaryScreen.WorkingArea;
        var w = Math.Min(1600, Math.Min(area.Width * 9/10, (area.Height - 80)*16/9));
        ClientSize = new Size(w,w*9/16);
        AutoScaleMode = AutoScaleMode.None;
        if(smoke) {
            ShowInTaskbar = false;
            Opacity = 0;
            Environment.ExitCode = 2;
        }
        player.DefaultBackgroundColor = BackColor;
        player.Dock = DockStyle.Fill;
        Controls.Add(player);
        Shown += Launch;
    }

    async void Launch(object sender, EventArgs args) {
        try {
            string folder = Path.Combine(root, "game");
            if(!File.Exists(Path.Combine(folder,"index.html")))throw new FileNotFoundException("游戏文件缺失，请解压整个游戏目录再运行。");
            var profile = smoke ? Path.Combine(Path.GetTempPath(),"ChinglishPanic-Smoke") :
                Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData),"ChinglishPanic","WebView2");
            var env = await CoreWebView2Environment.CreateAsync(null,profile);
            if(IsDisposed)return;
            await player.EnsureCoreWebView2Async(env);
            if(IsDisposed)return;
            var w = player.CoreWebView2;
            w.Settings.AreDefaultContextMenusEnabled=false;
            w.Settings.AreBrowserAcceleratorKeysEnabled=false;
            w.Settings.AreDevToolsEnabled=false;
            w.Settings.IsZoomControlEnabled=false;
            w.Settings.IsPinchZoomEnabled=false;
            w.Settings.IsStatusBarEnabled=false;
            w.Settings.IsSwipeNavigationEnabled=false;
            w.SetVirtualHostNameToFolderMapping("radio.example",folder,CoreWebView2HostResourceAccessKind.Deny);
            w.NavigationStarting += (o,e) => { if(e.Uri!=url)e.Cancel=true; };
            w.NewWindowRequested += (o,e) => e.Handled=true;
            w.WebMessageReceived += (o,e) => {
                if(e.Source!=url)return;
                var value=e.WebMessageAsJson;
                if(value=="\"fullscreen\"")ToggleScreen();
                if(value=="\"exit\"")BeginInvoke(new Action(Close));
            };
            w.NavigationCompleted += Loaded;
            w.Navigate(url);
            player.Focus();
        } catch(Exception e) { Fail(e.Message); }
    }

    async void Loaded(object sender,CoreWebView2NavigationCompletedEventArgs args) {
        if(!args.IsSuccess){Fail("本地游戏页面加载失败。"+args.WebErrorStatus);return;}
        if(!smoke)return;
        try{
            await Task.Delay(550);
            var result=await player.CoreWebView2.ExecuteScriptAsync(
              "(function(){try{localStorage.removeItem(STORAGE); save.resume=null; action('episode:4');" +
              "const ok=bank.length===96 && !!document.querySelector('.sheet') && current().id===48;" +
              "action('ans:'+run.options.indexOf(current().en));action('next');" +
              "const pass=ok && JSON.parse(localStorage.getItem(STORAGE)).resume.at===1 && run.hits===1;" +
              "action('home'); save.ink=null; action('write'); $('translation').value='I am coming on a horse.'; action('inkSubmit'); " +
              "const inkOK=pen.result.clip.includes('horse') && !!document.querySelector('.myLine mark') && save.resume.at===1;" +
              "action('home'); return pass && !!nativeHost && inkOK ? true : [ok,run?.at,!!nativeHost,pass,inkOK];}catch(e){return String(e)}})()");
            if(result!="true")throw new Exception("Native gameplay test failed: "+result);
            await Task.Delay(380);
            result=await player.CoreWebView2.ExecuteScriptAsync(
              "Array.from(document.images).every(i=>i.naturalWidth>0)&&document.images.length===3?true:Array.from(document.images,i=>[i.src,i.naturalWidth])");
            if(result!="true")throw new Exception("Native test failed: "+result);
            Environment.ExitCode=0;
            Close();
        }catch(Exception e){Fail(e.Message);}
    }

    void Fail(string reason) {
        if(IsDisposed)return;
        Environment.ExitCode=1;
        if(smoke)File.WriteAllText(Path.Combine(Path.GetTempPath(),"ChinglishPanic-Smoke.log"),reason);
        else MessageBox.Show(this,"启动失败。请确认已安装 Microsoft Edge WebView2 运行时，并保留完整游戏目录。\n也可双击 game\\index.html 在浏览器中游玩。\n\n"+reason,Text,MessageBoxButtons.OK,MessageBoxIcon.Error);
        Close();
    }

    void ToggleScreen(){
        if(!full){
            previous=WindowState;
            normal=previous==FormWindowState.Normal?Bounds:RestoreBounds;
            var target=Screen.FromControl(this).Bounds;
            WindowState=FormWindowState.Normal;
            FormBorderStyle=FormBorderStyle.None;
            Bounds=target;
        }else{
            FormBorderStyle=FormBorderStyle.Sizable;
            Bounds=normal;
            WindowState=previous;
        }
        full=!full;
        player.Focus();
    }
}
