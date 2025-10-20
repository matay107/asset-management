# Step 1 - Build Docker

<pre> 
docker build -t &lt;docker-image-name&gt;:latest -t &lt;docker-image-name&gt;:&lt;version&gt; .
</pre>

[//]: # (docker build -t monnanat:latest -t monnanat:0.1.0 .)

# Step 2 - Run Docker

<pre>
docker run -p 3000:3000 -n &lt;custom-name&gt; -d &lt;docker-image-name&gt; -v &lt;public_folder_on_host&gt;:/usr/src/public
</pre>

[//]: # (docker run -p 3000:3000 --name monnanat -d monnanat -v /home/monnanat.com/public_html/uploads:/usr/src/uploads)

# Step 3 - Set Proxy Bypass

### Apache

set vHost

<pre>
&lt;VirtualHost *:80>
    ServerName dev.example.com
    ProxyPass / http://127.0.0.1:3000/
    ProxyPassReverse / http://127.0.0.1:3000/
&lt;/VirtualHost>
</pre>

### Nginx

set config

<pre>
location / { 
    proxy_pass http://127.0.0.1:3000; 
}
</pre>

### litespeed

set vhost

<pre>
extprocessor proxyapp {
    type                    proxy
    address                 127.0.0.1:3000
    maxConns                100
    pcKeepAliveTimeout      60
    initTimeout             60
    retryTimeout            0
    respBuffer              0
}
</pre>

set .htaccess
<pre>
RewriteEngine On
RewriteRule ^(.*)$ HTTP://proxyapp/$1 [P]
</pre>