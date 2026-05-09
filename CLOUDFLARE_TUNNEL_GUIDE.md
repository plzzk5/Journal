# Cloudflare Tunnel 配置说明
# ================================

## 1. 安装 cloudflared

Windows 下载地址：
https://developers.cloudflare.com/cloudflare-one/connections/connect-networks/install-and-setup/tunnel-guide/

或者用 winget 安装：
```
winget install Cloudflare.cloudflared
```

安装后打开终端验证：
```
cloudflared --version
```


## 2. 启动隧道（临时模式）

适合临时使用，重启后需要重新运行：

```bash
cloudflared tunnel --url http://localhost:3000
```

运行后会显示类似：
```
Your tunneling connection is now established.
URL: https://xxxx-xxxx-xxxx.trycloudflare.com
```

把 `https://xxxx-xxxx-xxxx.trycloudflare.com` 发给对方即可。


## 3. 持久化配置（推荐）

### 3.1 创建隧道

```bash
cloudflared tunnel create journal
```

会生成一个隧道 ID（UUID 格式）。

### 3.2 创建配置文件

在用户目录下创建配置文件：

**Windows**: `C:\Users\你的用户名\.cloudflared\config.yml`
**Mac/Linux**: `~/.cloudflared/config.yml`

内容如下：

```yaml
tunnel: <这里填隧道ID>
credentials-file: <这里填凭证文件路径>

ingress:
  - hostname: journal.你的域名.com
    service: http://localhost:3000
  - service: http_status:404
```

### 3.3 添加 DNS 记录

```bash
cloudflared tunnel route dns journal journal.你的域名.com
```

### 3.4 启动

```bash
cloudflared tunnel run journal
```

### 3.5 设置开机自启（可选）

Windows 使用任务计划程序，Mac 使用 launchd。

---

## 4. 注意事项

- 关闭终端后隧道会断开，如需持久运行使用第 3 步
- 免费版域名每次重启会变化（临时模式）
- 保持本机 `npm run dev` 运行中
