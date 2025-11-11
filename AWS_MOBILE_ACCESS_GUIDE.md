# 📱 AWS Mobile Access - Troubleshooting Guide

## Current Status

✅ Server is running on `0.0.0.0:3000`
✅ Windows Firewall rule added
❌ External access not working yet

---

## 🔧 AWS Configuration Checklist

### 1. Security Group Configuration

**Go to AWS Console → EC2 → Security Groups**

Add this **Inbound Rule**:

| Type | Protocol | Port Range | Source | Description |
|------|----------|------------|--------|-------------|
| Custom TCP | TCP | 3000 | 0.0.0.0/0 | Flask App |

**Or using AWS CLI:**
```bash
aws ec2 authorize-security-group-ingress \
    --group-id sg-xxxxxxxxx \
    --protocol tcp \
    --port 3000 \
    --cidr 0.0.0.0/0
```

### 2. Network ACL (NACL)

**Check if Network ACL is blocking:**

1. Go to **VPC → Network ACLs**
2. Find the NACL for your subnet
3. Check **Inbound Rules**:
   - Should have rule allowing port 3000
   - Or rule allowing all traffic (0.0.0.0/0)

**Default NACL usually allows all traffic**

### 3. Instance Public IP

**Verify your instance has a public IP:**

```bash
# Check public IP
curl http://checkip.amazonaws.com
```

Your public IP: `13.247.22.82` ✅

### 4. Route Table

**Ensure route table has internet gateway:**

1. Go to **VPC → Route Tables**
2. Find route table for your subnet
3. Should have route: `0.0.0.0/0` → `igw-xxxxxxxx`

---

## 🚀 Quick Fix Options

### Option 1: Use Elastic IP (Recommended)

If you're using a dynamic IP, it might change. Allocate an Elastic IP:

```bash
# Allocate Elastic IP
aws ec2 allocate-address

# Associate with instance
aws ec2 associate-address \
    --instance-id i-xxxxxxxxx \
    --allocation-id eipalloc-xxxxxxxxx
```

### Option 2: Use AWS Systems Manager

Access via Session Manager (no ports needed):

```bash
aws ssm start-session --target i-xxxxxxxxx
```

### Option 3: Use ngrok (Quick Test)

For quick testing without AWS config:

```bash
# Install ngrok
choco install ngrok

# Run ngrok
ngrok http 3000
```

This gives you a public URL like: `https://abc123.ngrok.io`

---

## 📱 Access Methods

### Method 1: Direct IP (After AWS Config)

```
http://13.247.22.82:3000/client/login
```

### Method 2: Domain Name (Production)

1. **Buy domain** (e.g., GoDaddy, Namecheap)
2. **Create A record** pointing to `13.247.22.82`
3. **Access via**: `http://mycoachapp.com:3000`

### Method 3: Use AWS Load Balancer

1. **Create Application Load Balancer**
2. **Configure target group** (port 3000)
3. **Get ALB DNS name**
4. **Access via**: `http://my-alb-123456.us-east-1.elb.amazonaws.com`

---

## 🔍 Debugging Steps

### Step 1: Test from Server

```bash
# Test locally
curl http://localhost:3000/client/login

# Test via private IP
curl http://10.0.3.24:3000/client/login

# Test via public IP (from server)
curl http://13.247.22.82:3000/client/login
```

### Step 2: Test from Another Machine

```bash
# From your local computer
curl http://13.247.22.82:3000/client/login

# Or in browser
http://13.247.22.82:3000/client/login
```

### Step 3: Check Logs

```bash
# Check Flask logs
tail -f /path/to/flask.log

# Check Windows Event Viewer
eventvwr.msc
```

### Step 4: Verify Port is Open

```bash
# From external machine
telnet 13.247.22.82 3000

# Or use online tool
# https://www.yougetsignal.com/tools/open-ports/
```

---

## 🎯 Recommended Solution

### For Development/Testing: Use ngrok

**Quick and easy, no AWS config needed:**

1. **Install ngrok:**
   ```powershell
   choco install ngrok
   ```

2. **Run ngrok:**
   ```powershell
   ngrok http 3000
   ```

3. **Get public URL:**
   ```
   https://abc123.ngrok.io
   ```

4. **Access from phone:**
   ```
   https://abc123.ngrok.io/client/login
   ```

**Pros:**
- ✅ Works immediately
- ✅ HTTPS included (PWA works fully!)
- ✅ No AWS config needed
- ✅ Free tier available

**Cons:**
- ❌ URL changes each time
- ❌ Not for production

### For Production: Use Domain + SSL

1. **Buy domain** ($10-15/year)
2. **Point to AWS IP**
3. **Install SSL certificate** (free with Let's Encrypt)
4. **Use HTTPS**

---

## 🔐 Security Considerations

### Current Setup (HTTP)

⚠️ **Not secure for production:**
- No encryption
- Passwords sent in plain text
- PWA features limited

### Production Setup (HTTPS)

✅ **Secure:**
- Encrypted traffic
- SSL certificate
- Full PWA features
- Push notifications work

---

## 📋 AWS Security Group Template

**Minimal setup for testing:**

```json
{
  "IpPermissions": [
    {
      "IpProtocol": "tcp",
      "FromPort": 3000,
      "ToPort": 3000,
      "IpRanges": [{"CidrIp": "0.0.0.0/0"}]
    },
    {
      "IpProtocol": "tcp",
      "FromPort": 22,
      "ToPort": 22,
      "IpRanges": [{"CidrIp": "YOUR_IP/32"}]
    },
    {
      "IpProtocol": "tcp",
      "FromPort": 3389,
      "ToPort": 3389,
      "IpRanges": [{"CidrIp": "YOUR_IP/32"}]
    }
  ]
}
```

**Production setup:**

```json
{
  "IpPermissions": [
    {
      "IpProtocol": "tcp",
      "FromPort": 443,
      "ToPort": 443,
      "IpRanges": [{"CidrIp": "0.0.0.0/0"}]
    },
    {
      "IpProtocol": "tcp",
      "FromPort": 80,
      "ToPort": 80,
      "IpRanges": [{"CidrIp": "0.0.0.0/0"}]
    }
  ]
}
```

---

## 🎉 Quick Win: Use ngrok Now

**Get it working in 2 minutes:**

```powershell
# 1. Install ngrok
choco install ngrok

# 2. Run ngrok
cd C:\Users\Administrator\Documents\Agentic AI\Nutrition Agentic AI bot\checkin-agent-py
ngrok http 3000

# 3. Copy the HTTPS URL from ngrok output
# Example: https://abc123.ngrok.io

# 4. Open on your phone
# https://abc123.ngrok.io/client/login
```

**That's it!** Your app is now accessible from anywhere with HTTPS! 🎉

---

## 📞 Next Steps

1. **Try ngrok** (easiest, works immediately)
2. **Fix AWS Security Group** (for direct IP access)
3. **Get domain + SSL** (for production)

Choose based on your needs:
- **Testing**: ngrok
- **Development**: Direct IP
- **Production**: Domain + SSL

---

**Need help? Check AWS documentation or use ngrok for quick testing!**
