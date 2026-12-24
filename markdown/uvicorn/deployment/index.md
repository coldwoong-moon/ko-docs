<!-- 원문: https://uvicorn.dev/deployment/ | Uvicorn 0.58.0 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

서버 배포는 복잡한 영역이며, Uvicorn을 어떤 종류의 서비스에 배포하는지에 따라 달라집니다.

일반적으로는 다음과 같이 하는 것이 좋습니다:

* 로컬 개발에서는 명령줄에서 `uvicorn --reload`를 실행합니다.
* 프로덕션에서는 `gunicorn -k uvicorn.workers.UvicornWorker`를 실행합니다.
* 자체 호스팅 배포에서는 추가로 Nginx 뒤에서 실행합니다.
* 마지막으로 캐싱 지원과 강력한 DDOS 방어를 위해 모든 것을 CDN 뒤에서 실행합니다.

## 명령줄에서 실행하기

보통은 명령줄에서 `uvicorn`을 실행합니다.

```bash
$ uvicorn main:app --reload --port 5000
```

ASGI 애플리케이션은 `path.to.module:instance.path` 형식으로 지정해야 합니다.

로컬에서 실행할 때는 `--reload`를 사용해 자동 다시 로드를 켜세요.

`--reload`와 `--workers` 인자는 **상호 배타적**입니다.

사용할 수 있는 전체 옵션을 보려면 `uvicorn --help`를 사용하세요.

uvicorn을 실행할 때 지원하는 옵션에 관한 자세한 내용은 [설정 문서](../settings.md)를 참고하세요.

## 프로그래밍 방식으로 실행하기

Python 프로그램 안에서 직접 실행하려면 `uvicorn.run(app, **config)`를 사용해야 합니다. 예:

```py title="main.py"
import uvicorn

class App:
    ...

app = App()

if __name__ == "__main__":
    uvicorn.run("main:app", host="127.0.0.1", port=5000, log_level="info")
```

설정 옵션은 명령줄 도구와 같습니다.

앱 임포트 문자열 대신 애플리케이션 인스턴스 자체를 전달할 수도 *있다는* 점에 유의하세요.

```python
uvicorn.run(app, host="127.0.0.1", port=5000, log_level="info")
```

하지만 이 방식은 멀티프로세싱(`workers=NUM`)이나 다시 로드(`reload=True`)를 사용하지 않을 때만 동작하므로, 임포트 문자열 방식을 사용할 것을 권장합니다.

또한 이 경우 메인 모듈의 `if __name__ == '__main__'` 절 안에 `uvicorn.run`을 넣어야 한다는 점에 유의하세요.

!!! note "참고"
    `reload`와 `workers` 매개변수는 **상호 배타적**입니다.

## 프로세스 관리자 사용하기

프로세스 관리자로 Uvicorn을 실행하면 여러 프로세스를 탄력적으로 실행할 수 있고, 요청을 놓치지 않으면서 서버를 업그레이드할 수 있습니다.

프로세스 관리자는 소켓 설정을 처리하고, 여러 서버 프로세스를 시작하고, 프로세스가 살아 있는지 모니터링하며, 시그널을 수신해 프로세스를 재시작하거나 종료하거나 실행 중인 프로세스의 수를 늘리고 줄입니다.

### 내장 관리자

Uvicorn에는 여러 워커 프로세스를 실행할 수 있는 `--workers` 옵션이 있습니다.

```bash
$ uvicorn main:app --workers 4
```

gunicorn과 달리 uvicorn은 pre-fork를 사용하지 않고 [`spawn`](https://docs.python.org/3/library/multiprocessing.html#contexts-and-start-methods)을 사용하므로, uvicorn의 멀티프로세스 관리자는 Windows에서도 잘 동작합니다.

기본 프로세스 관리자는 자식 프로세스의 상태를 모니터링하고 예기치 않게 죽은 자식 프로세스를 자동으로 재시작합니다. 그뿐만 아니라 파이프라인을 통해 자식 프로세스의 상태도 모니터링합니다. 자식 프로세스가 우연히 멈추면, 해당 자식 프로세스는 막을 수 없는 시스템 시그널이나 인터페이스로 종료됩니다.

메인 프로세스에 특정 시그널을 보내 자식 프로세스를 관리할 수도 있습니다. (Windows에서는 지원하지 않습니다.)

- `SIGHUP`: 요청을 놓치지 않으면서 워커를 하나씩 정상적으로 재시작합니다. 새 워커는 디스크에 있는 새 코드를 반영합니다.
- `SIGTTIN`: 워커 프로세스의 수를 하나 늘립니다.
- `SIGTTOU`: 워커 프로세스의 수를 하나 줄입니다.

### Gunicorn

!!! warning "경고"
    `uvicorn.workers` 모듈은 사용이 중단되었으며 앞으로의 릴리스에서 제거될 예정입니다.

    대신 [`uvicorn-worker`](https://github.com/Kludex/uvicorn-worker) 패키지를 사용해야 합니다.

    ```bash
    python -m pip install uvicorn-worker
    ```

Gunicorn은 아마도 프로덕션 환경에서 Uvicorn을 실행하고 관리하는 가장 간단한 방법일 것입니다. Uvicorn에는 gunicorn 워커 클래스가 포함되어 있어 아주 적은 설정으로 준비할 수 있습니다.

다음은 워커 프로세스 네 개로 Gunicorn을 시작합니다:

`gunicorn -w 4 -k uvicorn.workers.UvicornWorker`

`UvicornWorker` 구현은 `uvloop`와 `httptools` 구현을 사용합니다. PyPy에서 실행하려면 대신 순수 python 구현을 사용해야 합니다. `UvicornH11Worker` 클래스를 사용하면 됩니다.

`gunicorn -w 4 -k uvicorn.workers.UvicornH11Worker`

Gunicorn은 Uvicorn과 다른 설정 옵션을 제공하므로, `--limit-concurrency` 같은 일부 옵션은 Gunicorn으로 실행할 때 아직 지원되지 않습니다.

uvicorn의 설정 인자를 gunicorn 워커에 전달해야 한다면 `UvicornWorker`를 서브클래싱해야 합니다:

```python
from uvicorn.workers import UvicornWorker

class MyUvicornWorker(UvicornWorker):
    CONFIG_KWARGS = {"loop": "asyncio", "http": "h11", "lifespan": "off"}
```

### Supervisor

`supervisor`를 프로세스 관리자로 사용하려면 다음 중 하나를 해야 합니다:

* 파일 디스크립터를 사용해 소켓을 uvicorn에 넘깁니다. supervisor는 이것을 항상 `0`으로 제공하며, `fcgi-program` 절에 설정해야 합니다.
* 또는 `uvicorn` 프로세스마다 UNIX 도메인 소켓을 사용합니다.

간단한 supervisor 설정은 다음과 같을 수 있습니다:

```ini title="supervisord.conf"
[supervisord]

[fcgi-program:uvicorn]
socket=tcp://localhost:8000
command=venv/bin/uvicorn --fd 0 main:App
numprocs=4
process_name=uvicorn-%(process_num)d
stdout_logfile=/dev/stdout
stdout_logfile_maxbytes=0
```

그런 다음 `supervisord -n`으로 실행합니다.

## Nginx 뒤에서 실행하기

Uvicorn 프로세스 앞에 Nginx를 프록시로 사용하는 것이 꼭 필요하지는 않지만, 복원력을 높이기 위해 권장합니다. Nginx는 정적 미디어를 제공하고 느린 요청을 버퍼링하는 일을 맡아 애플리케이션 서버의 부하를 최대한 덜어 줄 수 있습니다.

`Heroku` 같은 관리형 환경에서는 서버 프로세스가 이미 로드 밸런싱 프록시 뒤에서 실행되므로 보통 Nginx를 설정할 필요가 없습니다.

Nginx에서 프록시할 때 권장하는 구성은 Nginx와 Uvicorn을 실행하는 데 사용하는 프로세스 관리자 사이에 UNIX 도메인 소켓을 사용하는 것입니다. Uvicorn을 직접 사용한다면 `uvicorn --uds /path/to/socket.sock <...>`으로 UNIX 도메인 소켓에 바인딩할 수 있습니다.

하나 이상의 프록시 뒤에서 애플리케이션을 실행할 때는, 애플리케이션이 들어오는 연결의 클라이언트 주소와 연결이 `http`였는지 `https`였는지를 제대로 판단할 수 있도록 각 프록시가 적절한 헤더를 설정하는지 확인해야 합니다. 자세한 내용은 아래의 [프록시와 전달된 헤더](#proxies-and-forwarded-headers)를 참고하세요.

다음은 간단한 Nginx 설정의 예입니다. 이 예는 프록시 헤더를 설정하고, UNIX 도메인 소켓을 사용해 애플리케이션 서버와 통신합니다.

웹소켓 연결을 전달하기 위한 기본 설정도 포함되어 있습니다. 자세한 내용은 [Nginx 권장 사항](https://nginx.org/en/docs/http/websocket.html)을 확인하세요.

```conf
http {
  server {
    listen 80;
    client_max_body_size 4G;

    server_name example.com;

    location / {
      proxy_set_header Host $http_host;
      proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
      proxy_set_header X-Forwarded-Proto $scheme;
      proxy_set_header Upgrade $http_upgrade;
      proxy_set_header Connection $connection_upgrade;
      proxy_redirect off;
      proxy_buffering off;
      proxy_pass http://uvicorn;
    }

    location /static {
      # path for static files
      root /path/to/app/static;
    }
  }

  map $http_upgrade $connection_upgrade {
    default upgrade;
    '' close;
  }

  upstream uvicorn {
    server unix:/tmp/uvicorn.sock;
  }

}
```

여러 헤더 조합을 사용하거나 애플리케이션이 둘 이상의 중간 프록시 서비스 뒤에서 실행되는 더 복잡한 프록시 구성에서는 Uvicorn의 `--proxy-headers` 동작으로 충분하지 않을 수 있습니다.

그런 경우에는 요청 헤더에 따라 `client`와 `scheme`을 설정하는 ASGI 미들웨어를 사용하는 것이 좋습니다.

## CDN 뒤에서 실행하기

Cloudflare나 Cloud Front 같은 콘텐츠 전송 네트워크 뒤에서 실행하면 DDoS 공격에 대한 강력한 보호 계층을 얻을 수 있습니다. 서비스는 엄청난 양의 트래픽을 처리하도록 설계되고 DDoS 공격 연결을 감지해 차단하는 기능을 갖춘, 거대한 프록시와 로드 밸런서 클러스터 뒤에서 실행됩니다.

캐시 제어 헤더를 적절히 사용하면 CDN이 항상 서버로 요청을 전달하지 않고도 많은 양의 데이터를 제공할 수 있습니다.

콘텐츠 전송 네트워크는 적은 노력으로 HTTPS 종료를 제공하는 방법이 될 수도 있습니다.

## HTTPS로 실행하기

uvicorn을 https로 실행하려면 인증서와 개인 키가 필요합니다. 이것을 얻는 권장 방법은 [Let's Encrypt](https://letsencrypt.org/)를 사용하는 것입니다.

https로 로컬 개발을 할 때는 [mkcert](https://github.com/FiloSottile/mkcert)로 유효한 인증서와 개인 키를 생성할 수 있습니다.

```bash
$ uvicorn main:app --port 5000 --ssl-keyfile=./key.pem --ssl-certfile=./cert.pem
```

### gunicorn 워커 실행하기

gunicorn용 uvicorn 워커에서도 인증서를 사용할 수 있습니다.

```bash
$ gunicorn --keyfile=./key.pem --certfile=./cert.pem -k uvicorn.workers.UvicornWorker main:app
```

### SSL 컨텍스트 사용자 지정하기

`--ssl-*` 플래그로 다룰 수 없는 TLS 상황(예: 상호 TLS, 사용자 지정 `SSLContext.options`, `minimum_version` 올리기, 메모리에서 인증서 로드하기)에서는 `uvicorn.run()`이나 `Config`에 `ssl_context_factory`를 전달하세요.

팩토리는 `Config` 인스턴스와, `Config`의 `ssl_*` 설정으로 표준 컨텍스트를 만드는 `default_ssl_context_factory` 콜러블을 받습니다. 이것을 사용해 uvicorn의 기본값에서 시작해 수정하거나, 무시하고 처음부터 자신만의 컨텍스트를 만드세요. `ssl_*` 설정은 기본 팩토리만 사용하므로 호출하지 않으면 사실상 쓰이지 않습니다.

```python
import ssl
from collections.abc import Callable

import uvicorn
from uvicorn.config import Config


def ssl_context_factory(config: Config, default_ssl_context_factory: Callable[[], ssl.SSLContext]) -> ssl.SSLContext:
    context = default_ssl_context_factory()
    context.minimum_version = ssl.TLSVersion.TLSv1_3
    return context


uvicorn.run(
    "main:app",
    ssl_keyfile="key.pem",
    ssl_certfile="cert.pem",
    ssl_context_factory=ssl_context_factory,
)
```

팩토리는 각 워커 프로세스 안에서 호출되므로 `--reload`와 `--workers > 1`에서도 동작합니다. 이 모드들에서는 팩토리 자체가 피클할 수 있어야 합니다(최상위 함수는 괜찮지만 람다와 로컬 클로저는 안 됩니다). `Config`의 `ssl_*` 설정은 `default_ssl_context_factory()`만 사용합니다. 그것을 호출하지 않고 컨텍스트를 직접 만들면 이 설정들은 무시됩니다.

## 프록시와 전달된 헤더

하나 이상의 프록시 뒤에서 애플리케이션을 실행하면 요청에 관한 일부 정보가 사라집니다. 이를 피하기 위해 대부분의 프록시는 다운스트림 서버가 읽을 수 있도록 이 정보를 담은 헤더를 추가합니다.

Uvicorn은 현재 다음 헤더를 지원합니다:

- `X-Forwarded-For`([MDN 레퍼런스](https://developer.mozilla.org/en-US/docs/Web/HTTP/Headers/X-Forwarded-For))
- `X-Forwarded-Proto`([MDN 레퍼런스](https://developer.mozilla.org/en-US/docs/Web/HTTP/Headers/X-Forwarded-Proto))

Uvicorn은 이 헤더를 사용해 요청의 클라이언트와 프로토콜을 올바르게 설정할 수 있습니다. 하지만 이 헤더는 누구나 설정할 수 있으므로, 어떤 "클라이언트"가 올바르게 설정했다고 신뢰할지 설정해야 합니다.

Uvicorn이 IP 주소(예: `127.0.0.1`), IP 네트워크(예: `10.100.0.0/16`) 또는 리터럴(예: `/path/to/socket.sock`)을 신뢰하도록 설정할 수 있습니다. CLI에서 실행할 때는 `--forwarded-allow-ips`로 설정합니다.

!!! Warning "실제로 신뢰할 수 있는 클라이언트만 신뢰하세요!"
    다른 클라이언트를 잘못 신뢰하면 악의적인 행위자가 애플리케이션에 보이는 자신의 클라이언트 주소를 위조할 수 있습니다.

프록시 체인은 쉼표로 구분된 하나의 값 대신 홉마다 한 번씩 헤더를 보낼 수 있습니다. 반복된 `X-Forwarded-For` 필드는 순서대로 합쳐지고(동등한 쉼표 구분 목록으로, [RFC 9110, 5.3](https://www.rfc-editor.org/rfc/rfc9110#section-5.3)), `X-Forwarded-Proto`는 마지막 필드를 사용합니다.

자세한 내용은 [`ProxyHeadersMiddleware`](https://github.com/Kludex/uvicorn/blob/main/uvicorn/middleware/proxy_headers.py)를 확인하세요.

### 클라이언트 포트

현재 `ProxyHeadersMiddleware`가 신뢰할 수 있는 클라이언트 값을 가져올 수 있으면 클라이언트의 포트는 `0`으로 설정됩니다. 이 헤더들을 사용하면 포트 정보가 사라지기 때문입니다.

### UNIX 도메인 소켓(UDS)

여러 HTTP 서버 사이의 통신에 UNIX 도메인 소켓을 사용하는 일은 흔하지만, 받은 값이 주소가 아닌 여러 문자열이거나 누락된 값일 수 있어 기대하는 값과 어긋날 수 있습니다.

예를 들면:

- NGINX 자체가 UDS 뒤에서 실행되면 `X-Forwarded-For` 헤더에 클라이언트로 리터럴 `unix:`를 추가합니다.
- Uvicorn이 UDS 뒤에서 실행되면 최초 클라이언트는 `None`이 됩니다.

### 모두 신뢰하기

무엇을 신뢰할지 지정하는 대신, 리터럴 `"*"`를 사용해 모든 클라이언트를 신뢰하도록 Uvicorn에 지시할 수 있습니다. (예를 들어 프록시가 기존 헤더를 제거한 뒤 자신의 헤더를 설정하기 때문에) 전달된 헤더 안의 모든 값을 신뢰할 수 있다고 아는 경우에만 설정해야 합니다.
