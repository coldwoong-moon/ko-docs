<!-- 원문: https://docs.aiohttp.org/en/stable/deployment.html | aiohttp 3.14.5 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 서버 배포

aiohttp 서버를 배포하는 방법은 여러 가지입니다:

- 독립 실행형 서버
- [nginx](glossary.md#term-nginx), HAProxy 또는 다른 *리버스 프록시 서버* 뒤에서 백엔드 서버 풀 실행하기
- *리버스 프록시* 뒤에서 [gunicorn](glossary.md#term-gunicorn) 사용하기

방법마다 장단점이 있습니다.

## 독립 실행형

[`aiohttp.web.Application`](web_reference.md#aiohttp.web.Application "aiohttp.web.Application") 인스턴스를 전달하여 [`aiohttp.web.run_app()`](web_reference.md#aiohttp.web.run_app "aiohttp.web.run_app") 함수를 호출하기만 하면 됩니다.

이 방법은 아주 간단하며 단순한 경우에는 최선의 해결책일 수 있습니다. 하지만 모든 CPU 코어를 활용하지는 않습니다.

여러 aiohttp 서버 인스턴스를 실행하려면 *리버스 프록시*를 사용하세요.

## Nginx+supervisord

aiohttp 서버를 [nginx](glossary.md#term-nginx) 뒤에서 실행하면 여러 이점이 있습니다.

첫째, nginx는 훌륭한 프런트엔드 서버입니다. 형식이 잘못된 http 프로토콜 등을 이용한 많은 공격을 막을 수 있습니다.

둘째, nginx 뒤에서 여러 aiohttp 인스턴스를 실행하면 모든 CPU 코어를 활용할 수 있습니다.

셋째, nginx는 aiohttp의 내장 정적 파일 지원보다 훨씬 빠르게 정적 파일을 제공합니다.

하지만 이 방법은 설정이 더 복잡합니다.

### Nginx 설정

다음은 Nginx 설정 파일의 짧은 예제입니다. 사용할 수 있는 모든 Nginx 옵션을 다루지는 않습니다.

자세한 내용은 [Nginx 튜토리얼](https://www.nginx.com/resources/admin-guide/) 과 [Nginx 공식 문서](http://nginx.org/en/docs/http/ngx_http_proxy_module.html) 를 읽어 보세요.

먼저 HTTP 서버 자체를 설정합니다:

```nginx
http {
  server {
    listen 80;
    client_max_body_size 4G;

    server_name example.com;

    location / {
      proxy_set_header Host $http_host;
      proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
      proxy_redirect off;
      proxy_buffering off;
      proxy_pass http://aiohttp;
    }

    location /static {
      # path for static files
      root /path/to/app/static;
    }

  }
}
```

이 설정은 `example.com`이라는 서버에 대해 포트 `80`에서 수신 대기하고 모든 것을 `aiohttp` 백엔드 그룹으로 보냅니다.

또한 `/path/to/app/static` 경로의 정적 파일을 `example.com/static`으로 제공합니다.

다음으로 *aiohttp 업스트림 그룹*을 설정해야 합니다:

```nginx
http {
  upstream aiohttp {
    # fail_timeout=0 means we always retry an upstream even if it failed
    # to return a good HTTP response

    # Unix domain servers
    server unix:/tmp/example_1.sock fail_timeout=0;
    server unix:/tmp/example_2.sock fail_timeout=0;
    server unix:/tmp/example_3.sock fail_timeout=0;
    server unix:/tmp/example_4.sock fail_timeout=0;

    # Unix domain sockets are used in this example due to their high performance,
    # but TCP/IP sockets could be used instead:
    # server 127.0.0.1:8081 fail_timeout=0;
    # server 127.0.0.1:8082 fail_timeout=0;
    # server 127.0.0.1:8083 fail_timeout=0;
    # server 127.0.0.1:8084 fail_timeout=0;
  }
}
```

`http://example.com/static`에 대한 요청을 제외한 `http://example.com`의 모든 HTTP 요청은 백엔드 서버 `example1.sock`, `example2.sock`, `example3.sock`, `example4.sock` 중 하나로 보내집니다. 기본적으로 Nginx는 라운드 로빈 알고리즘으로 백엔드를 선택합니다.

참고

Nginx가 유일한 *리버스 프록시 서버*는 아니지만 가장 인기 있는 서버입니다. HAProxy 같은 대안도 사용할 수 있습니다.

### Supervisord

Nginx를 설정한 다음에는 aiohttp 백엔드를 시작해야 합니다. 시스템이 재부팅되거나 백엔드가 비정상 종료된 뒤 자동으로 시작되도록 도구를 사용하는 것이 가장 좋습니다.

Supervisord, Upstart, Systemd, Gaffer, Circus, Runit 등 여러 방법이 있습니다.

여기서는 [Supervisord](http://supervisord.org/) 를 예로 사용합니다:

```cfg
[program:aiohttp]
numprocs = 4
numprocs_start = 1
process_name = example_%(process_num)s

; Unix socket paths are specified by command line.
command=/path/to/aiohttp_example.py --path=/tmp/example_%(process_num)s.sock

; We can just as easily pass TCP port numbers:
; command=/path/to/aiohttp_example.py --port=808%(process_num)s

user=nobody
autostart=true
autorestart=true
```

### aiohttp 서버

마지막 단계는 aiohttp 서버가 supervisord와 함께 동작하도록 준비하는 것입니다.

[`aiohttp.web.Application`](web_reference.md#aiohttp.web.Application "aiohttp.web.Application")을 올바르게 설정했고 포트를 명령줄로 지정한다고 가정하면 할 일은 간단합니다:

```python
# aiohttp_example.py
import argparse
from aiohttp import web

parser = argparse.ArgumentParser(description="aiohttp server example")
parser.add_argument('--path')
parser.add_argument('--port')

if __name__ == '__main__':
    app = web.Application()
    # configure app

    args = parser.parse_args()
    web.run_app(app, path=args.path, port=args.port)
```

실제 사용 사례에서는 로깅 같은 다른 것도 설정해야 하겠지만, 이 주제의 범위를 벗어납니다.

## Nginx+Gunicorn

aiohttp는 pre-fork 워커 모델에 기반한 [Gunicorn](https://gunicorn.org/) 으로 배포할 수 있습니다. Gunicorn은 들어오는 요청을 처리하도록 앱을 워커 프로세스로 실행합니다.

[Nginx만 사용하는](#aiohttp-deployment-nginx-supervisord) 배포와 달리, 이 방법에서는 여러 aiohttp 프로세스를 직접 실행하고 supervisord 같은 도구로 감시할 필요가 없습니다. 하지만 공짜는 없습니다. gunicorn에서 aiohttp 애플리케이션을 실행하면 약간 더 느립니다.

### 환경 준비

먼저 배포 환경을 설정해야 합니다. 이 예제는 [Ubuntu](https://www.ubuntu.com/) 16.04를 기준으로 합니다.

애플리케이션을 위한 디렉터리를 만듭니다:

```python
>> mkdir myapp
>> cd myapp
```

Python 가상 환경을 만듭니다:

```python
>> python3 -m venv venv
>> source venv/bin/activate
```

가상 환경이 준비되었으니 aiohttp와 gunicorn을 설치합니다:

```python
>> pip install gunicorn
>> pip install aiohttp
```

### 애플리케이션

간단한 애플리케이션을 작성해 파일로 저장해 봅시다. 이 파일의 이름은 *my_app_module.py*로 하겠습니다:

```python
from aiohttp import web

async def index(request):
    return web.Response(text="Welcome home!")

my_web_app = web.Application()
my_web_app.router.add_get('/', index)
```

### 애플리케이션 팩토리

매개변수를 받지 않고 애플리케이션 인스턴스를 반환하는 코루틴을 진입점으로 삼을 수도 있습니다:

```python
from aiohttp import web

async def index(request):
    return web.Response(text="Welcome home!")

async def my_web_app():
    app = web.Application()
    app.router.add_get('/', index)
    return app
```

### Gunicorn 시작하기

[Gunicorn을 실행](https://gunicorn.org/run/) 할 때는 모듈 이름, 즉 *my_app_module*과 앱 또는 애플리케이션 팩토리의 이름, 즉 *my_web_app*을 제공하고, 그 밖의 [Gunicorn 설정](https://gunicorn.org/reference/settings/) 은 명령줄 플래그나 설정 파일로 제공합니다.

여기서는 다음을 사용합니다:

- 서버의 소켓 주소를 설정하는 `--bind` 플래그;
- Gunicorn의 기본 워커 유형 대신 사용자 지정 워커 서브클래스를 사용하겠다고 Gunicorn에 알려 주는 `--worker-class` 플래그;
- 요청을 처리하는 데 워커 프로세스를 몇 개 사용할지 Gunicorn에 알려 주려면 `--workers` 플래그도 사용할 수 있습니다. (권장 사항은 [워커는 몇 개가 적당할까?](https://gunicorn.org/design/#how-many-workers) 문서를 참고하세요.)
- 접근 로그가 기록되게 하려면 `--accesslog` 플래그도 사용할 수 있습니다. (자세한 내용은 [로깅](logging.md#gunicorn-accesslog)을 참고하세요.)

사용자 지정 워커 서브클래스는 `aiohttp.GunicornWebWorker`에 정의되어 있습니다:

```python
>> gunicorn my_app_module:my_web_app --bind localhost:8080 --worker-class aiohttp.GunicornWebWorker
[2017-03-11 18:27:21 +0000] [1249] [INFO] Starting gunicorn 19.7.1
[2017-03-11 18:27:21 +0000] [1249] [INFO] Listening at: http://127.0.0.1:8080 (1249)
[2017-03-11 18:27:21 +0000] [1249] [INFO] Using worker: aiohttp.worker.GunicornWebWorker
[2015-03-11 18:27:21 +0000] [1253] [INFO] Booting worker with pid: 1253
```

이제 Gunicorn이 실행 중이며 앱의 워커 프로세스로 요청을 처리할 준비가 되었습니다.

참고

다른 asyncio 이벤트 루프인 [uvloop](https://github.com/MagicStack/uvloop) 를 사용하려면 `aiohttp.GunicornUVLoopWebWorker` 워커 클래스를 사용할 수 있습니다.

### NGINX로 프록시하기

다음과 같은 설정으로 NGINX를 통해 gunicorn 워커를 프록시할 수 있습니다:

```nginx
worker_processes 1;
user nobody nogroup;
events {
    worker_connections 1024;
}
http {
    ## Main Server Block
    server {
        ## Open by default.
        listen                80 default_server;
        server_name           main;
        client_max_body_size  200M;

        ## Main site location.
        location / {
            proxy_pass                          http://127.0.0.1:8080;
            proxy_set_header                    Host $host;
            proxy_set_header X-Forwarded-Host   $server_name;
            proxy_set_header X-Real-IP          $remote_addr;
        }
    }
}
```

gunicorn이 localhost 주소의 포트 8080에서 요청을 수신 대기하므로, [proxy_pass](https://nginx.org/en/docs/http/ngx_http_proxy_module.html#proxy_pass) 지시어를 사용해 웹 트래픽을 워커로 보낼 수 있습니다. 모든 것이 올바르게 설정되었다면 웹 서버의 ip 주소로 애플리케이션에 접근할 수 있어야 합니다.

### NGINX + SSL로 프록시하기

다음은 SSL 연결을 받도록 설정한 NGINX 구성 예제입니다:

```nginx
worker_processes 1;
user nobody nogroup;
events {
    worker_connections 1024;
}
http {
    ## SSL Redirect
    server {
        listen 80       default;
        return 301      https://$host$request_uri;
    }

    ## Main Server Block
    server {
        # Open by default.
        listen                443 ssl default_server;
        listen                [::]:443 ssl default_server;
        server_name           main;
        client_max_body_size  200M;

        ssl_certificate       /etc/secrets/cert.pem;
        ssl_certificate_key   /etc/secrets/key.pem;

        ## Main site location.
        location / {
            proxy_pass                          http://127.0.0.1:8080;
            proxy_set_header                    Host $host;
            proxy_set_header X-Forwarded-Host   $server_name;
            proxy_set_header X-Real-IP          $remote_addr;
        }
    }
}
```

첫 번째 server 블록은 포트 80에서 일반 http 연결을 받아 안전한 SSL 연결로 리디렉션합니다. 두 번째 블록은 앞의 예제와 같지만, 열린 포트를 https로 바꾸고 `ssl_certificate`와 `ssl_certificate_key` 지시어로 SSL 인증서가 저장된 위치를 지정해야 합니다.

개발 중에는 [테스트용으로 자체 서명 인증서를 직접 만들고](https://www.digitalocean.com/community/tutorials/how-to-create-a-self-signed-ssl-certificate-for-nginx-in-ubuntu-18-04), 프로덕션으로 옮길 준비가 되면 [Let’s Encrypt](https://letsencrypt.org/) 같은 다른 서비스를 사용할 수 있습니다.

### 추가 정보

권장되는 nginx 설정에 관한 자세한 내용은 [공식 문서](https://gunicorn.org/deploy/) 를 참고하세요. [안전한 https 연결 설정](https://nginx.org/en/docs/http/configuring_https_servers.html) 에 대해서도 더 알아볼 수 있습니다.

### 로깅 설정

`aiohttp`와 `gunicorn`은 접근 로그를 지정하는 형식이 서로 다릅니다.

기본적으로 aiohttp는 자체 기본값을 사용합니다:

```python
'%a %t "%r" %s %b "%{Referer}i" "%{User-Agent}i"'
```

자세한 내용은 [접근 로그 형식 명세](logging.md#aiohttp-logging-access-log-format-spec)를 읽어 보세요.

### Apache로 프록시하기(위험은 스스로 감수)

aiohttp 서버 앞에 Apache2를 사용할 때 문제가 보고되었습니다: #2687 Intermittent 502 proxy errors when running behind Apache <https://github.com/aio-libs/aiohttp/issues/2687>.
