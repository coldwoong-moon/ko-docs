<!-- 원문: https://docs.docker.com/engine/swarm/configs/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# Docker Config로 구성 데이터 저장하기

## config 소개

Docker Swarm 서비스 config를 사용하면 구성 파일처럼 민감하지 않은 정보를 서비스의 이미지나 실행 중인 컨테이너 외부에 저장할 수 있습니다. 이를 통해 컨테이너에 구성 파일을 바인드 마운트하거나 환경 변수를 사용할 필요 없이 이미지를 최대한 범용적으로 유지할 수 있습니다.

config는 [시크릿](secrets.md)과 비슷한 방식으로 동작하지만, 저장 시 암호화되지 않으며 RAM 디스크를 사용하지 않고 컨테이너의 파일 시스템에 직접 마운트된다는 점이 다릅니다. config는 언제든지 서비스에 추가하거나 서비스에서 제거할 수 있으며, 여러 서비스가 config를 공유할 수 있습니다. 최대한의 유연성을 위해 config를 환경 변수나 레이블과 함께 사용할 수도 있습니다. config 값은 일반 문자열이나 바이너리 콘텐츠(최대 500kb)일 수 있습니다.

!!! note "Note"

    Docker config는 Swarm 서비스에서만 사용할 수 있으며 독립 실행형 컨테이너에서는 사용할 수 없습니다. 이 기능을 사용하려면 컨테이너를 규모가 1인 서비스로 실행하도록 조정하는 것을 고려하세요.

config는 Linux 서비스와 Windows 서비스 모두에서 지원됩니다.

### Windows 지원

Docker는 Windows 컨테이너의 config를 지원하지만 구현에 차이가 있으며, 아래 예에서 이를 언급합니다. 다음과 같은 주요 차이점을 염두에 두세요.

- Windows는 디렉터리가 아닌 파일의 바인드 마운트를 지원하지 않으므로, 사용자 지정 대상이 있는 config 파일은 Windows 컨테이너에 직접 바인드 마운트되지 않습니다. 대신 컨테이너의 모든 config는 컨테이너 안의 `C:\ProgramData\Docker\internal\configs`(애플리케이션이 의존해서는 안 되는 구현 세부 사항)에 마운트됩니다. 심볼릭 링크를 사용해 이 위치에서 컨테이너 안에 있는 config의 원하는 대상을 가리킵니다. 기본 대상은 `C:\ProgramData\Docker\configs`입니다.

- Windows 컨테이너를 사용하는 서비스를 만들 때 UID, GID, 모드를 지정하는 옵션은 config에서 지원되지 않습니다. 현재 config에는 컨테이너 안에서 관리자와 `system` 접근 권한이 있는 사용자만 접근할 수 있습니다.

- Windows에서는 `config://<config-name>` 형식으로 `--credential-spec`을 사용해 서비스를 만들거나 업데이트합니다. 이렇게 하면 컨테이너가 시작되기 전에 gMSA 자격 증명 파일이 노드로 직접 전달됩니다. gMSA 자격 증명은 워커 노드의 디스크에 기록되지 않습니다. 자세한 내용은 [Swarm에 서비스 배포하기](services.md#gmsa-for-swarm)를 참고하세요.

## Docker가 config를 관리하는 방식

Swarm에 config를 추가하면 Docker는 상호 TLS 연결을 통해 config를 Swarm 매니저로 보냅니다. config는 암호화된 Raft 로그에 저장됩니다. 전체 Raft 로그는 다른 매니저에 복제되므로 나머지 Swarm 관리 데이터와 같은 고가용성이 config에도 보장됩니다.

새로 만들거나 실행 중인 서비스에 config 접근 권한을 부여하면 config가 컨테이너에 파일로 마운트됩니다. Linux 컨테이너에서 컨테이너 안의 마운트 지점 위치는 기본적으로 `/<config-name>`입니다. Windows 컨테이너에서는 모든 config가 `C:\ProgramData\Docker\configs`에 마운트되고, 원하는 위치(기본값은 `C:\<config-name>`)에 심볼릭 링크가 만들어집니다.

사용자나 그룹의 숫자 ID 또는 이름을 사용해 config의 소유권(`uid`와 `gid`)을 설정할 수 있습니다. 파일 권한(`mode`)도 지정할 수 있습니다. Windows 컨테이너에서는 이런 설정이 무시됩니다.

- 설정하지 않으면 config는 컨테이너 명령을 실행하는 사용자(흔히 `root`)와 그 사용자의 기본 그룹(역시 흔히 `root`)이 소유합니다.
- 설정하지 않으면 config는 모두가 읽을 수 있는 권한(모드 `0444`)을 갖습니다. 다만 컨테이너 안에 `umask`가 설정되어 있으면 모드는 그 `umask` 값의 영향을 받습니다.

언제든지 서비스를 업데이트해 추가 config에 대한 접근 권한을 부여하거나 특정 config에 대한 접근 권한을 취소할 수 있습니다.

노드는 Swarm 매니저이거나 config 접근 권한이 부여된 서비스 태스크를 실행하는 경우에만 config에 접근할 수 있습니다. 컨테이너 태스크의 실행이 중지되면 그 태스크와 공유한 config는 해당 컨테이너의 인메모리 파일 시스템에서 마운트 해제되고 노드의 메모리에서 지워집니다.

노드가 config에 접근할 수 있는 태스크 컨테이너를 실행하는 동안 Swarm과의 연결이 끊어지면, 태스크 컨테이너는 여전히 config에 접근할 수 있지만 노드가 Swarm에 다시 연결될 때까지 업데이트를 받을 수 없습니다.

언제든지 개별 config를 추가하거나 검사하고 모든 config를 나열할 수 있습니다. 실행 중인 서비스가 사용하는 config는 제거할 수 없습니다. 실행 중인 서비스를 중단하지 않고 config를 제거하는 방법은 [config 교체하기](#example-rotate-a-config)를 참고하세요.

config를 더 쉽게 업데이트하거나 롤백하려면 config 이름에 버전 번호나 날짜를 추가하는 것을 고려하세요. 주어진 컨테이너 안에서 config의 마운트 지점을 제어할 수 있으므로 이를 더 쉽게 할 수 있습니다.

스택을 업데이트하려면 Compose 파일을 변경한 다음 `docker stack deploy -c <new-compose-file> <stack-name>`을 다시 실행합니다. 이 파일에서 새 config를 사용하면 서비스가 그 config를 사용하기 시작합니다. 구성은 불변이므로 기존 서비스의 파일은 변경할 수 없다는 점을 염두에 두세요. 대신 다른 파일을 사용하는 새 config를 만듭니다.

`docker stack rm`을 실행해 앱을 중지하고 스택을 내릴 수 있습니다. 이렇게 하면 같은 스택 이름으로 `docker stack deploy`가 만든 모든 config가 제거됩니다. 서비스가 참조하지 않는 config와 `docker service update --config-rm` 이후 남아 있는 config를 포함해 *모든* config가 제거됩니다.

## `docker config` 명령에 대해 더 읽어 보기

다음 링크를 사용해 특정 명령에 대해 읽어 보거나 [서비스에서 config를 사용하는 예](#advanced-example-use-configs-with-a-nginx-service)로 계속 진행하세요.

- [`docker config create`](https://docs.docker.com/reference/cli/docker/config/create/)
- [`docker config inspect`](https://docs.docker.com/reference/cli/docker/config/inspect/)
- [`docker config ls`](https://docs.docker.com/reference/cli/docker/config/ls/)
- [`docker config rm`](https://docs.docker.com/reference/cli/docker/config/rm/)

## 예제

이 절에는 Docker config를 사용하는 방법을 보여 주는 단계별 예가 있습니다.

!!! note "Note"

    이 예에서는 단순하게 설명하기 위해 단일 엔진 Swarm과 확장하지 않은 서비스를 사용합니다. 예에서는 Linux 컨테이너를 사용하지만 Windows 컨테이너도 config를 지원합니다.

### Compose 파일에서 config 정의하고 사용하기

`docker stack` 명령은 Compose 파일에서 config를 정의하는 것을 지원합니다. 그러나 `docker compose`에서는 `configs` 키가 지원되지 않습니다. 자세한 내용은 [Compose 파일 레퍼런스](../../reference/compose-file/configs.md)를 참고하세요.

### 간단한 예: config 시작하기

이 간단한 예는 단 몇 개의 명령으로 config가 동작하는 방식을 보여 줍니다. 실제 예는 [고급 예: Nginx 서비스에서 config 사용하기](#advanced-example-use-configs-with-a-nginx-service)로 이동하세요.

1. Docker에 config를 추가합니다. `docker config create` 명령은 config를 읽을 파일을 나타내는 마지막 인수가 `-`로 설정되어 있으므로 표준 입력을 읽습니다.

    ```console
    $ echo "This is a config" | docker config create my-config -
    ```

2. `redis` 서비스를 만들고 config 접근 권한을 부여합니다. 기본적으로 컨테이너는 `/my-config`에서 config에 접근할 수 있지만, `target` 옵션을 사용해 컨테이너의 파일 이름을 사용자 지정할 수 있습니다.

    ```console
    $ docker service create --name redis --config my-config redis:alpine
    ```

3. `docker service ps`를 사용해 태스크가 문제없이 실행되고 있는지 확인합니다. 모든 것이 정상이면 출력은 다음과 비슷합니다.

    ```console
    $ docker service ps redis

    ID            NAME     IMAGE         NODE              DESIRED STATE  CURRENT STATE          ERROR  PORTS
    bkna6bpn8r1a  redis.1  redis:alpine  ip-172-31-46-109  Running        Running 8 seconds ago
    ```

4. `docker ps`를 사용해 `redis` 서비스 태스크 컨테이너의 ID를 가져옵니다. 이 ID로 `docker container exec`를 사용해 컨테이너에 연결하고 config 데이터 파일의 내용을 읽을 수 있습니다. 이 파일은 기본적으로 모두가 읽을 수 있으며 config 이름과 같은 이름을 갖습니다. 아래 첫 번째 명령은 컨테이너 ID를 찾는 방법을 보여 주고, 두 번째와 세 번째 명령은 셸 완성을 사용해 이를 자동으로 수행합니다.

    ```console
    $ docker ps --filter name=redis -q

    5cb1c2348a59

    $ docker container exec $(docker ps --filter name=redis -q) ls -l /my-config

    -r--r--r--    1 root     root            12 Jun  5 20:49 my-config

    $ docker container exec $(docker ps --filter name=redis -q) cat /my-config

    This is a config
    ```

5. config를 제거해 봅니다. `redis` 서비스가 실행 중이고 config에 접근할 수 있으므로 제거에 실패합니다.

    ```console

    $ docker config ls

    ID                          NAME                CREATED             UPDATED
    fzwcfuqjkvo5foqu7ts7ls578   hello               31 minutes ago      31 minutes ago


    $ docker config rm my-config

    Error response from daemon: rpc error: code = 3 desc = config 'my-config' is
    in use by the following service: redis
    ```

6. 서비스를 업데이트해 실행 중인 `redis` 서비스에서 config 접근 권한을 제거합니다.

    ```console
    $ docker service update --config-rm my-config redis
    ```

7. 3단계와 4단계를 다시 반복해 서비스가 더 이상 config에 접근할 수 없는지 확인합니다. `service update` 명령이 서비스를 다시 배포하므로 컨테이너 ID가 다릅니다.

    ```console
    $ docker container exec -it $(docker ps --filter name=redis -q) cat /my-config

    cat: can't open '/my-config': No such file or directory
    ```

8. 서비스를 중지하고 제거한 다음 Docker에서 config를 제거합니다.

    ```console
    $ docker service rm redis

    $ docker config rm my-config
    ```

### 간단한 예: Windows 서비스에서 config 사용하기

이는 Microsoft Windows 10에서 Windows 컨테이너를 실행하는 Docker for Windows에서 Microsoft IIS 서비스와 함께 config를 사용하는 방법을 보여 주는 매우 간단한 예입니다. 웹페이지를 config에 저장하는 단순한 예입니다.

이 예에서는 PowerShell이 설치되어 있다고 가정합니다.

1. 다음 내용을 새 파일 `index.html`에 저장합니다.

    ```html
    <html lang="en">
      <head><title>Hello Docker</title></head>
      <body>
        <p>Hello Docker! You have deployed an HTML page.</p>
      </body>
    </html>
    ```

2. 아직 하지 않았다면 Swarm을 초기화하거나 Swarm에 참가합니다.

    ```powershell
    docker swarm init
    ```

3. `index.html` 파일을 `homepage`라는 Swarm config로 저장합니다.

    ```powershell
    docker config create homepage index.html
    ```

4. IIS 서비스를 만들고 `homepage` config 접근 권한을 부여합니다.

    ```powershell
    docker service create
        --name my-iis
        --publish published=8000,target=8000
        --config src=homepage,target="\inetpub\wwwroot\index.html"
        microsoft/iis:nanoserver
    ```

5. `http://localhost:8000/`에서 IIS 서비스에 접근합니다. 첫 번째 단계의 HTML 콘텐츠가 제공되어야 합니다.

6. 서비스와 config를 제거합니다.

    ```powershell
    docker service rm my-iis

    docker config rm homepage
    ```

### 예: 템플릿 config 사용하기

템플릿 엔진을 사용해 내용이 생성되는 구성을 만들려면 `--template-driver` 매개변수를 사용하고 엔진 이름을 인수로 지정합니다. 템플릿은 컨테이너가 만들어질 때 렌더링됩니다.

1. 다음 내용을 새 파일 `index.html.tmpl`에 저장합니다.

    ```html
    <html lang="en">
      <head><title>Hello Docker</title></head>
      <body>
        <p>Hello {{ env "HELLO" }}! I'm service {{ .Service.Name }}.</p>
      </body>
    </html>
    ```

2. `index.html.tmpl` 파일을 `homepage`라는 Swarm config로 저장합니다. `--template-driver` 매개변수를 제공하고 템플릿 엔진으로 `golang`을 지정합니다.

    ```console
    $ docker config create --template-driver golang homepage index.html.tmpl
    ```

3. Nginx를 실행하고 환경 변수 HELLO와 config에 접근할 수 있는 서비스를 만듭니다.

    ```console
    $ docker service create \
         --name hello-template \
         --env HELLO="Docker" \
         --config source=homepage,target=/usr/share/nginx/html/index.html \
         --publish published=3000,target=80 \
         nginx:alpine
    ```

4. 서비스가 작동하는지 확인합니다. Nginx 서버에 접근할 수 있고 올바른 출력이 제공되어야 합니다.

    ```console
    $ curl http://0.0.0.0:3000

    <html lang="en">
      <head><title>Hello Docker</title></head>
      <body>
        <p>Hello Docker! I'm service hello-template.</p>
      </body>
    </html>
    ```

### 고급 예: Nginx 서비스에서 config 사용하기

이 예는 두 부분으로 나뉩니다. [첫 번째 부분](#generate-the-site-certificate)은 사이트 인증서를 생성하는 내용이며 Docker config를 직접 다루지는 않지만, [두 번째 부분](#configure-the-nginx-container)을 준비합니다. 두 번째 부분에서는 사이트 인증서를 일련의 시크릿으로, Nginx 구성을 config로 저장하고 사용합니다. 이 예는 컨테이너 안의 대상 위치와 파일 권한(`mode`) 같은 config의 옵션을 설정하는 방법을 보여 줍니다.

#### 사이트 인증서 생성하기

사이트의 루트 CA와 TLS 인증서 및 키를 생성합니다. 프로덕션 사이트에서는 `Let’s Encrypt` 같은 서비스를 사용해 TLS 인증서와 키를 생성할 수 있지만, 이 예에서는 명령줄 도구를 사용합니다. 이 단계는 약간 복잡하지만 Docker 시크릿으로 저장할 대상을 마련하기 위한 설정 단계일 뿐입니다. 이 하위 단계를 건너뛰려면 [Let's Encrypt를 사용](https://letsencrypt.org/getting-started/)해 사이트 키와 인증서를 생성하고, 파일 이름을 `site.key`와 `site.crt`로 지정한 다음 [Nginx 컨테이너 구성하기](#configure-the-nginx-container)로 건너뛸 수 있습니다.

1. 루트 키를 생성합니다.

    ```console
    $ openssl genrsa -out "root-ca.key" 4096
    ```

2. 루트 키를 사용해 CSR을 생성합니다.

    ```console
    $ openssl req \
              -new -key "root-ca.key" \
              -out "root-ca.csr" -sha256 \
              -subj '/C=US/ST=CA/L=San Francisco/O=Docker/CN=Swarm Secret Example CA'
    ```

3. 루트 CA를 구성합니다. `root-ca.cnf`라는 새 파일을 편집하고 다음 내용을 붙여 넣습니다. 이렇게 하면 루트 CA가 중간 CA가 아니라 리프 인증서에만 서명하도록 제한됩니다.

    ```ini
    [root_ca]
    basicConstraints = critical,CA:TRUE,pathlen:1
    keyUsage = critical, nonRepudiation, cRLSign, keyCertSign
    subjectKeyIdentifier=hash
    ```

4. 인증서에 서명합니다.

    ```console
    $ openssl x509 -req -days 3650 -in "root-ca.csr" \
                   -signkey "root-ca.key" -sha256 -out "root-ca.crt" \
                   -extfile "root-ca.cnf" -extensions \
                   root_ca
    ```

5. 사이트 키를 생성합니다.

    ```console
    $ openssl genrsa -out "site.key" 4096
    ```

6. 사이트 인증서를 생성하고 사이트 키로 서명합니다.

    ```console
    $ openssl req -new -key "site.key" -out "site.csr" -sha256 \
              -subj '/C=US/ST=CA/L=San Francisco/O=Docker/CN=localhost'
    ```

7. 사이트 인증서를 구성합니다. `site.cnf`라는 새 파일을 편집하고 다음 내용을 붙여 넣습니다. 이렇게 하면 사이트 인증서가 서버를 인증하는 데만 사용되고 인증서에 서명하는 데는 사용될 수 없도록 제한됩니다.

    ```ini
    [server]
    authorityKeyIdentifier=keyid,issuer
    basicConstraints = critical,CA:FALSE
    extendedKeyUsage=serverAuth
    keyUsage = critical, digitalSignature, keyEncipherment
    subjectAltName = DNS:localhost, IP:127.0.0.1
    subjectKeyIdentifier=hash
    ```

8. 사이트 인증서에 서명합니다.

    ```console
    $ openssl x509 -req -days 750 -in "site.csr" -sha256 \
        -CA "root-ca.crt" -CAkey "root-ca.key" -CAcreateserial \
        -out "site.crt" -extfile "site.cnf" -extensions server
    ```

9. `site.csr`과 `site.cnf` 파일은 Nginx 서비스에 필요하지 않지만, 새 사이트 인증서를 생성하려면 필요합니다. `root-ca.key` 파일을 보호하세요.

#### Nginx 컨테이너 구성하기

1. HTTPS를 통해 정적 파일을 제공하는 아주 기본적인 Nginx 구성을 만듭니다. TLS 인증서와 키는 쉽게 교체할 수 있도록 Docker 시크릿으로 저장합니다.

    현재 디렉터리에 다음 내용으로 `site.conf`라는 새 파일을 만듭니다.

    ```nginx
    server {
        listen                443 ssl;
        server_name           localhost;
        ssl_certificate       /run/secrets/site.crt;
        ssl_certificate_key   /run/secrets/site.key;

        location / {
            root   /usr/share/nginx/html;
            index  index.html index.htm;
        }
    }
    ```

2. 키와 인증서를 나타내는 시크릿 두 개를 만듭니다. 500KB보다 작기만 하면 어떤 파일이든 시크릿으로 저장할 수 있습니다. 이를 통해 키와 인증서를 사용하는 서비스로부터 키와 인증서를 분리할 수 있습니다. 이 예에서는 시크릿 이름과 파일 이름이 같습니다.

    ```console
    $ docker secret create site.key site.key

    $ docker secret create site.crt site.crt
    ```

3. `site.conf` 파일을 Docker config에 저장합니다. 첫 번째 매개변수는 config의 이름이고 두 번째 매개변수는 config를 읽을 파일입니다.

    ```console
    $ docker config create site.conf site.conf
    ```

    config를 나열합니다.

    ```console
    $ docker config ls

    ID                          NAME                CREATED             UPDATED
    4ory233120ccg7biwvy11gl5z   site.conf           4 seconds ago       4 seconds ago
    ```

4. Nginx를 실행하고 두 시크릿과 config에 접근할 수 있는 서비스를 만듭니다. 파일을 모두가 아니라 소유자와 소유자의 그룹만 읽을 수 있도록 모드를 `0440`으로 설정합니다.

    ```console
    $ docker service create \
         --name nginx \
         --secret site.key \
         --secret site.crt \
         --config source=site.conf,target=/etc/nginx/conf.d/site.conf,mode=0440 \
         --publish published=3000,target=443 \
         nginx:latest \
         sh -c "exec nginx -g 'daemon off;'"
    ```

    실행 중인 컨테이너 안에는 이제 다음 파일 세 개가 있습니다.

    - `/run/secrets/site.key`
    - `/run/secrets/site.crt`
    - `/etc/nginx/conf.d/site.conf`

5. Nginx 서비스가 실행 중인지 확인합니다.

    ```console
    $ docker service ls

    ID            NAME   MODE        REPLICAS  IMAGE
    zeskcec62q24  nginx  replicated  1/1       nginx:latest

    $ docker service ps nginx

    NAME                  IMAGE         NODE  DESIRED STATE  CURRENT STATE          ERROR  PORTS
    nginx.1.9ls3yo9ugcls  nginx:latest  moby  Running        Running 3 minutes ago
    ```

6. 서비스가 작동하는지 확인합니다. Nginx 서버에 접근할 수 있고 올바른 TLS 인증서가 사용되어야 합니다.

    ```console
    $ curl --cacert root-ca.crt https://0.0.0.0:3000

    <!DOCTYPE html>
    <html>
    <head>
    <title>Welcome to nginx!</title>
    <style>
        body {
            width: 35em;
            margin: 0 auto;
            font-family: Tahoma, Verdana, Arial, sans-serif;
        }
    </style>
    </head>
    <body>
    <h1>Welcome to nginx!</h1>
    <p>If you see this page, the nginx web server is successfully installed and
    working. Further configuration is required.</p>

    <p>For online documentation and support, refer to
    <a href="https://nginx.org">nginx.org</a>.<br/>
    Commercial support is available at
    <a href="https://www.nginx.com">www.nginx.com</a>.</p>

    <p><em>Thank you for using nginx.</em></p>
    </body>
    </html>
    ```

    ```console
    $ openssl s_client -connect 0.0.0.0:3000 -CAfile root-ca.crt

    CONNECTED(00000003)
    depth=1 /C=US/ST=CA/L=San Francisco/O=Docker/CN=Swarm Secret Example CA
    verify return:1
    depth=0 /C=US/ST=CA/L=San Francisco/O=Docker/CN=localhost
    verify return:1
    ---
    Certificate chain
     0 s:/C=US/ST=CA/L=San Francisco/O=Docker/CN=localhost
       i:/C=US/ST=CA/L=San Francisco/O=Docker/CN=Swarm Secret Example CA
    ---
    Server certificate
    -----BEGIN CERTIFICATE-----
    …
    -----END CERTIFICATE-----
    subject=/C=US/ST=CA/L=San Francisco/O=Docker/CN=localhost
    issuer=/C=US/ST=CA/L=San Francisco/O=Docker/CN=Swarm Secret Example CA
    ---
    No client certificate CA names sent
    ---
    SSL handshake has read 1663 bytes and written 712 bytes
    ---
    New, TLSv1/SSLv3, Cipher is AES256-SHA
    Server public key is 4096 bit
    Secure Renegotiation IS supported
    Compression: NONE
    Expansion: NONE
    SSL-Session:
        Protocol  : TLSv1
        Cipher    : AES256-SHA
        Session-ID: A1A8BF35549C5715648A12FD7B7E3D861539316B03440187D9DA6C2E48822853
        Session-ID-ctx:
        Master-Key: F39D1B12274BA16D3A906F390A61438221E381952E9E1E05D3DD784F0135FB81353DA38C6D5C021CB926E844DFC49FC4
        Key-Arg   : None
        Start Time: 1481685096
        Timeout   : 300 (sec)
        Verify return code: 0 (ok)
    ```

7. 다음 예로 계속 진행하지 않는다면 `nginx` 서비스와 저장된 시크릿 및 config를 제거해 이 예를 실행한 뒤 정리합니다.

    ```console
    $ docker service rm nginx

    $ docker secret rm site.crt site.key

    $ docker config rm site.conf
    ```

이제 구성이 이미지에서 분리된 Nginx 서비스를 구성했습니다. 사용자 지정 이미지를 전혀 빌드하지 않고도 정확히 같은 이미지에 구성만 달리해 여러 사이트를 실행할 수 있습니다.

### 예: config 교체하기

config를 교체하려면 먼저 현재 사용 중인 config와 다른 이름으로 새 config를 저장합니다. 그런 다음 이전 config를 제거하고 컨테이너 안의 같은 마운트 지점에 새 config를 추가해 서비스를 다시 배포합니다. 이 예는 앞의 예를 바탕으로 `site.conf` 구성 파일을 교체합니다.

1. 로컬에서 `site.conf` 파일을 편집합니다. `index` 줄에 `index.php`를 추가하고 파일을 저장합니다.

    ```nginx
    server {
        listen                443 ssl;
        server_name           localhost;
        ssl_certificate       /run/secrets/site.crt;
        ssl_certificate_key   /run/secrets/site.key;

        location / {
            root   /usr/share/nginx/html;
            index  index.html index.htm index.php;
        }
    }
    ```

2. 새 `site.conf`를 사용해 `site-v2.conf`라는 새 Docker config를 만듭니다.

    ```bah
    $ docker config create site-v2.conf site.conf
    ```

3. 이전 config 대신 새 config를 사용하도록 `nginx` 서비스를 업데이트합니다.

    ```console
    $ docker service update \
      --config-rm site.conf \
      --config-add source=site-v2.conf,target=/etc/nginx/conf.d/site.conf,mode=0440 \
      nginx
    ```

4. `docker service ps nginx`를 사용해 `nginx` 서비스가 완전히 다시 배포되었는지 확인합니다. 다시 배포되었다면 이전 `site.conf` config를 제거할 수 있습니다.

    ```console
    $ docker config rm site.conf
    ```

5. 정리하려면 `nginx` 서비스와 시크릿, config를 제거합니다.

    ```console
    $ docker service rm nginx

    $ docker secret rm site.crt site.key

    $ docker config rm site-v2.conf
    ```

이제 이미지를 다시 빌드할 필요 없이 `nginx` 서비스의 구성을 업데이트했습니다.
