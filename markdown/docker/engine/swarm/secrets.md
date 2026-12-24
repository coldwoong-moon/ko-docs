<!-- 원문: https://docs.docker.com/engine/swarm/secrets/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# Docker 시크릿으로 민감한 데이터 관리하기

## 시크릿 소개

Docker Swarm 서비스에서 *시크릿*은 비밀번호, SSH 개인 키, SSL 인증서처럼 네트워크를 통해 전송하거나 Dockerfile 또는 애플리케이션 소스 코드에 암호화하지 않은 상태로 저장해서는 안 되는 데이터 덩어리입니다. Docker *시크릿*을 사용하면 이 데이터를 중앙에서 관리하고, 접근해야 하는 컨테이너에만 안전하게 전송할 수 있습니다. 시크릿은 Docker Swarm에서 전송 중에도 저장 시에도 암호화됩니다. 주어진 시크릿에는 명시적으로 접근 권한이 부여된 서비스만, 그리고 그 서비스 태스크가 실행 중인 동안에만 접근할 수 있습니다.

컨테이너가 런타임에 필요로 하지만 이미지나 소스 제어에 저장하고 싶지 않은 민감한 데이터는 모두 시크릿을 사용해 관리할 수 있습니다. 예를 들면 다음과 같습니다.

- 사용자 이름과 비밀번호
- TLS 인증서와 키
- SSH 키
- 데이터베이스나 내부 서버의 이름 같은 그 밖의 중요한 데이터
- 일반 문자열 또는 바이너리 콘텐츠(최대 500kb)

!!! note "Note"

    Docker 시크릿은 Swarm 서비스에서만 사용할 수 있으며 독립 실행형 컨테이너에서는 사용할 수 없습니다. 이 기능을 사용하려면 컨테이너를 서비스로 실행하도록 조정하는 것을 고려하세요. 상태 저장 컨테이너는 일반적으로 컨테이너 코드를 변경하지 않고 규모 1로 실행할 수 있습니다.

시크릿의 또 다른 사용 사례는 컨테이너와 자격 증명 집합 사이에 추상화 계층을 제공하는 것입니다. 애플리케이션에 별도의 개발, 테스트, 프로덕션 환경이 있는 시나리오를 생각해 보세요. 각 환경은 개발, 테스트, 프로덕션 Swarm에 같은 시크릿 이름으로 저장된 서로 다른 자격 증명을 가질 수 있습니다. 컨테이너는 시크릿의 이름만 알면 세 환경 모두에서 동작할 수 있습니다.

시크릿을 사용해 구성 파일처럼 민감하지 않은 데이터를 관리할 수도 있습니다. 그러나 Docker는 민감하지 않은 데이터를 저장하기 위해 [config](configs.md)를 사용하는 것을 지원합니다. config는 RAM 디스크를 사용하지 않고 컨테이너의 파일 시스템에 직접 마운트됩니다.

### Windows 지원

Docker는 Windows 컨테이너의 시크릿을 지원합니다. 구현에 차이가 있는 경우 아래 예에서 언급합니다. 다음과 같은 주요 차이점을 염두에 두세요.

- Microsoft Windows에는 RAM 디스크를 관리하는 내장 드라이버가 없으므로, 실행 중인 Windows 컨테이너 안에서 시크릿은 컨테이너의 루트 디스크에 평문으로 저장됩니다. 그러나 컨테이너가 중지되면 시크릿은 명시적으로 제거됩니다. 또한 Windows는 `docker commit`이나 비슷한 명령을 사용해 실행 중인 컨테이너를 이미지로 저장하는 것을 지원하지 않습니다.

- Windows에서는 실행 중인 컨테이너의 시크릿이 저장 시 암호화되도록 호스트 머신에서 Docker 루트 디렉터리가 들어 있는 볼륨에 [BitLocker](https://technet.microsoft.com/en-us/library/cc732774(v=ws.11).aspx)를 활성화하는 것이 좋습니다.

- Windows는 디렉터리가 아닌 파일의 바인드 마운트를 지원하지 않으므로, 사용자 지정 대상이 있는 시크릿 파일은 Windows 컨테이너에 직접 바인드 마운트되지 않습니다. 대신 컨테이너의 모든 시크릿은 컨테이너 안의 `C:\ProgramData\Docker\internal\secrets`(애플리케이션이 의존해서는 안 되는 구현 세부 사항)에 마운트됩니다. 심볼릭 링크를 사용해 이 위치에서 컨테이너 안에 있는 시크릿의 원하는 대상을 가리킵니다. 기본 대상은 `C:\ProgramData\Docker\secrets`입니다.

- Windows 컨테이너를 사용하는 서비스를 만들 때 UID, GID, 모드를 지정하는 옵션은 시크릿에서 지원되지 않습니다. 현재 시크릿에는 컨테이너 안에서 관리자와 `system` 접근 권한이 있는 사용자만 접근할 수 있습니다.

## Docker가 시크릿을 관리하는 방식

Swarm에 시크릿을 추가하면 Docker는 상호 TLS 연결을 통해 시크릿을 Swarm 매니저로 보냅니다. 시크릿은 암호화된 Raft 로그에 저장됩니다. 전체 Raft 로그는 다른 매니저에 복제되므로 나머지 Swarm 관리 데이터와 같은 고가용성이 시크릿에도 보장됩니다.

새로 만들거나 실행 중인 서비스에 시크릿 접근 권한을 부여하면 복호화된 시크릿이 인메모리 파일 시스템으로 컨테이너에 마운트됩니다. 컨테이너 안의 마운트 지점 위치는 기본적으로 Linux 컨테이너에서는 `/run/secrets/<secret_name>`, Windows 컨테이너에서는 `C:\ProgramData\Docker\secrets`입니다. 사용자 지정 위치를 지정할 수도 있습니다.

언제든지 서비스를 업데이트해 추가 시크릿에 대한 접근 권한을 부여하거나 특정 시크릿에 대한 접근 권한을 취소할 수 있습니다.

노드는 Swarm 매니저이거나 시크릿 접근 권한이 부여된 서비스 태스크를 실행하는 경우에만 (암호화된) 시크릿에 접근할 수 있습니다. 컨테이너 태스크의 실행이 중지되면 그 태스크와 공유한 복호화된 시크릿은 해당 컨테이너의 인메모리 파일 시스템에서 마운트 해제되고 노드의 메모리에서 지워집니다.

노드가 시크릿에 접근할 수 있는 태스크 컨테이너를 실행하는 동안 Swarm과의 연결이 끊어지면, 태스크 컨테이너는 여전히 시크릿에 접근할 수 있지만 노드가 Swarm에 다시 연결될 때까지 업데이트를 받을 수 없습니다.

언제든지 개별 시크릿을 추가하거나 검사하고 모든 시크릿을 나열할 수 있습니다. 실행 중인 서비스가 사용하는 시크릿은 제거할 수 없습니다. 실행 중인 서비스를 중단하지 않고 시크릿을 제거하는 방법은 [시크릿 교체하기](#example-rotate-a-secret)를 참고하세요.

시크릿을 더 쉽게 업데이트하거나 롤백하려면 시크릿 이름에 버전 번호나 날짜를 추가하는 것을 고려하세요. 주어진 컨테이너 안에서 시크릿의 마운트 지점을 제어할 수 있으므로 이를 더 쉽게 할 수 있습니다.

## `docker secret` 명령에 대해 더 읽어 보기

다음 링크를 사용해 특정 명령에 대해 읽어 보거나 [서비스에서 시크릿을 사용하는 예](#simple-example-get-started-with-secrets)로 계속 진행하세요.

- [`docker secret create`](https://docs.docker.com/reference/cli/docker/secret/create/)
- [`docker secret inspect`](https://docs.docker.com/reference/cli/docker/secret/inspect/)
- [`docker secret ls`](https://docs.docker.com/reference/cli/docker/secret/ls/)
- [`docker secret rm`](https://docs.docker.com/reference/cli/docker/secret/rm/)
- `docker service create`의 [`--secret`](https://docs.docker.com/reference/cli/docker/service/create/#secret) 플래그
- `docker service update`의 [`--secret-add`와 `--secret-rm`](https://docs.docker.com/reference/cli/docker/service/update/#secret-add) 플래그

## Compose 파일에서 시크릿 정의하고 사용하기

Docker Swarm과 함께 Compose 파일에서 시크릿을 사용하는 것은 `docker secret create`를 사용해 시크릿을 정의하는 것만큼 간단합니다.

```console
$ printf "my-secret" | docker secret create some_secret -
```

`compose.yml` 파일의 최상위 `secrets` 속성에서 시크릿을 `external`로 선언할 수 있습니다.

```yaml
services:
    api:
        image: my-web-app
        environment:
            MY_ENV: /run/secrets/some_secret
        secrets:
            - some_secret

secrets:
    some_secret:
        external: true
```

`docker compose`와 `docker stack` 명령은 모두 Compose 파일에서 시크릿을 정의하는 것을 지원합니다. 자세한 내용은 [Compose 파일 레퍼런스](../../reference/compose-file/secrets.md)를 참고하세요.

## 예제

이 절에는 Docker 시크릿을 사용하는 방법을 보여 주는 단계별 예가 세 개 있습니다. 이 예에서 사용하는 이미지는 Docker 시크릿을 더 쉽게 사용할 수 있도록 업데이트되었습니다. 자신의 이미지를 비슷한 방식으로 수정하는 방법은 [이미지에 Docker 시크릿 지원 추가하기](#build-support-for-docker-secrets-into-your-images)를 참고하세요.

!!! note "Note"

    이 예에서는 단순하게 설명하기 위해 단일 엔진 Swarm과 확장하지 않은 서비스를 사용합니다. 예에서는 Linux 컨테이너를 사용하지만 Windows 컨테이너도 시크릿을 지원합니다. [Windows 지원](#windows-support)을 참고하세요.

### 간단한 예: 시크릿 시작하기

이 간단한 예는 단 몇 개의 명령으로 시크릿이 동작하는 방식을 보여 줍니다. 실제 예는 [중급 예: Nginx 서비스에서 시크릿 사용하기](#intermediate-example-use-secrets-with-a-nginx-service)로 이동하세요.

1. Docker에 시크릿을 추가합니다. `docker secret create` 명령은 시크릿을 읽을 파일을 나타내는 마지막 인수가 `-`로 설정되어 있으므로 표준 입력을 읽습니다.

    ```console
    $ printf "This is a secret" | docker secret create my_secret_data -
    ```

2. `redis` 서비스를 만들고 시크릿 접근 권한을 부여합니다. 기본적으로 컨테이너는 `/run/secrets/<secret_name>`에서 시크릿에 접근할 수 있지만, `target` 옵션을 사용해 컨테이너의 파일 이름을 사용자 지정할 수 있습니다.

    ```console
    $ docker service  create --name redis --secret my_secret_data redis:alpine
    ```

3. `docker service ps`를 사용해 태스크가 문제없이 실행되고 있는지 확인합니다. 모든 것이 정상이면 출력은 다음과 비슷합니다.

    ```console
    $ docker service ps redis

    ID            NAME     IMAGE         NODE              DESIRED STATE  CURRENT STATE          ERROR  PORTS
    bkna6bpn8r1a  redis.1  redis:alpine  ip-172-31-46-109  Running        Running 8 seconds ago  
    ```

    오류가 있어 태스크가 실패하고 반복해서 다시 시작된다면 다음과 같은 출력이 표시됩니다.

    ```console
    $ docker service ps redis

    NAME                      IMAGE         NODE  DESIRED STATE  CURRENT STATE          ERROR                      PORTS
    redis.1.siftice35gla      redis:alpine  moby  Running        Running 4 seconds ago                             
     \_ redis.1.whum5b7gu13e  redis:alpine  moby  Shutdown       Failed 20 seconds ago      "task: non-zero exit (1)"  
     \_ redis.1.2s6yorvd9zow  redis:alpine  moby  Shutdown       Failed 56 seconds ago      "task: non-zero exit (1)"  
     \_ redis.1.ulfzrcyaf6pg  redis:alpine  moby  Shutdown       Failed about a minute ago  "task: non-zero exit (1)"  
     \_ redis.1.wrny5v4xyps6  redis:alpine  moby  Shutdown       Failed 2 minutes ago       "task: non-zero exit (1)"
    ```

4. `docker ps`를 사용해 `redis` 서비스 태스크 컨테이너의 ID를 가져옵니다. 이 ID로 `docker container exec`를 사용해 컨테이너에 연결하고 시크릿 데이터 파일의 내용을 읽을 수 있습니다. 이 파일은 기본적으로 모두가 읽을 수 있으며 시크릿 이름과 같은 이름을 갖습니다. 아래 첫 번째 명령은 컨테이너 ID를 찾는 방법을 보여 주고, 두 번째와 세 번째 명령은 셸 완성을 사용해 이를 자동으로 수행합니다.

    ```console
    $ docker ps --filter name=redis -q

    5cb1c2348a59

    $ docker container exec $(docker ps --filter name=redis -q) ls -l /run/secrets

    total 4
    -r--r--r--    1 root     root            17 Dec 13 22:48 my_secret_data

    $ docker container exec $(docker ps --filter name=redis -q) cat /run/secrets/my_secret_data

    This is a secret
    ```

5. 컨테이너를 커밋해도 시크릿을 사용할 수 없는지 확인합니다.

    ```console
    $ docker commit $(docker ps --filter name=redis -q) committed_redis

    $ docker run --rm -it committed_redis cat /run/secrets/my_secret_data

    cat: can't open '/run/secrets/my_secret_data': No such file or directory
    ```

6. 시크릿을 제거해 봅니다. `redis` 서비스가 실행 중이고 시크릿에 접근할 수 있으므로 제거에 실패합니다.

    ```console
    $ docker secret ls

    ID                          NAME                CREATED             UPDATED
    wwwrxza8sxy025bas86593fqs   my_secret_data      4 hours ago         4 hours ago


    $ docker secret rm my_secret_data

    Error response from daemon: rpc error: code = 3 desc = secret
    'my_secret_data' is in use by the following service: redis
    ```

7. 서비스를 업데이트해 실행 중인 `redis` 서비스에서 시크릿 접근 권한을 제거합니다.

    ```console
    $ docker service update --secret-rm my_secret_data redis
    ```

8. 3단계와 4단계를 다시 반복해 서비스가 더 이상 시크릿에 접근할 수 없는지 확인합니다. `service update` 명령이 서비스를 다시 배포하므로 컨테이너 ID가 다릅니다.

    ```console
    $ docker container exec -it $(docker ps --filter name=redis -q) cat /run/secrets/my_secret_data

    cat: can't open '/run/secrets/my_secret_data': No such file or directory
    ```

9. 서비스를 중지하고 제거한 다음 Docker에서 시크릿을 제거합니다.

    ```console
    $ docker service rm redis

    $ docker secret rm my_secret_data
    ```

### 간단한 예: Windows 서비스에서 시크릿 사용하기

이는 Microsoft Windows 10에서 Windows 컨테이너를 실행하는 Docker for Windows에서 Microsoft IIS 서비스와 함께 시크릿을 사용하는 방법을 보여 주는 매우 간단한 예입니다. 웹페이지를 시크릿에 저장하는 단순한 예입니다.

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

    ```console
    > docker swarm init
    ```

3. `index.html` 파일을 `homepage`라는 Swarm 시크릿으로 저장합니다.

    ```console
    > docker secret create homepage index.html
    ```

4. IIS 서비스를 만들고 `homepage` 시크릿 접근 권한을 부여합니다.

    ```console
    > docker service create `
        --name my-iis `
        --publish published=8000,target=8000 `
        --secret src=homepage,target="\inetpub\wwwroot\index.html" `
        microsoft/iis:nanoserver
    ```

    !!! note "Note"

        엄밀히 말하면 이 예에서 시크릿을 사용할 이유는 없으며, [config](configs.md)가 더 적합합니다. 이 예는 설명을 위한 것일 뿐입니다.

5. `http://localhost:8000/`에서 IIS 서비스에 접근합니다. 첫 번째 단계의 HTML 콘텐츠가 제공되어야 합니다.

6. 서비스와 시크릿을 제거합니다.

    ```console
    > docker service rm my-iis
    > docker secret rm homepage
    > docker image remove secret-test
    ```

### 중급 예: Nginx 서비스에서 시크릿 사용하기

이 예는 두 부분으로 나뉩니다. [첫 번째 부분](#generate-the-site-certificate)은 사이트 인증서를 생성하는 내용이며 Docker 시크릿을 직접 다루지는 않지만, [두 번째 부분](#configure-the-nginx-container)을 준비합니다. 두 번째 부분에서는 사이트 인증서와 Nginx 구성을 시크릿으로 저장하고 사용합니다.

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
    $ openssl x509 -req  -days 3650  -in "root-ca.csr" \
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
        -CA "root-ca.crt" -CAkey "root-ca.key"  -CAcreateserial \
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

2. 키, 인증서, `site.conf`를 나타내는 시크릿 세 개를 만듭니다. 500KB보다 작기만 하면 어떤 파일이든 시크릿으로 저장할 수 있습니다. 이를 통해 키, 인증서, 구성을 사용하는 서비스로부터 이들을 분리할 수 있습니다. 각 명령에서 마지막 인수는 호스트 머신의 파일 시스템에서 시크릿을 읽을 파일의 경로를 나타냅니다. 이 예에서는 시크릿 이름과 파일 이름이 같습니다.

    ```console
    $ docker secret create site.key site.key

    $ docker secret create site.crt site.crt

    $ docker secret create site.conf site.conf
    ```

    ```console
    $ docker secret ls

    ID                          NAME                  CREATED             UPDATED
    2hvoi9mnnaof7olr3z5g3g7fp   site.key       58 seconds ago      58 seconds ago
    aya1dh363719pkiuoldpter4b   site.crt       24 seconds ago      24 seconds ago
    zoa5df26f7vpcoz42qf2csth8   site.conf      11 seconds ago      11 seconds ago
    ```

3. Nginx를 실행하고 세 시크릿에 접근할 수 있는 서비스를 만듭니다. `docker service create` 명령의 마지막 부분은 `site.conf` 시크릿의 위치에서 Nginx가 추가 구성 파일을 찾는 `/etc/nginx.conf.d/`로 심볼릭 링크를 만듭니다. 이 단계는 Nginx가 실제로 시작되기 전에 일어나므로 Nginx 구성을 변경해도 이미지를 다시 빌드할 필요가 없습니다.

    !!! note "Note"

        일반적으로는 `site.conf`를 제자리에 복사하는 Dockerfile을 만들고, 이미지를 빌드하고, 사용자 지정 이미지를 사용해 컨테이너를 실행합니다. 이 예에는 사용자 지정 이미지가 필요하지 않습니다. `site.conf`를 제자리에 놓고 컨테이너를 실행하는 작업을 한 단계로 수행합니다.

    시크릿은 기본적으로 컨테이너의 `/run/secrets/` 디렉터리 안에 있으므로, 다른 경로에서 시크릿을 사용할 수 있게 하려면 컨테이너에서 추가 단계가 필요할 수 있습니다. 아래 예는 Nginx가 읽을 수 있도록 `site.conf` 파일의 실제 위치로 심볼릭 링크를 만듭니다.

    ```console
    $ docker service create \
         --name nginx \
         --secret site.key \
         --secret site.crt \
         --secret site.conf \
         --publish published=3000,target=443 \
         nginx:latest \
         sh -c "ln -s /run/secrets/site.conf /etc/nginx/conf.d/site.conf && exec nginx -g 'daemon off;'"
    ```

    심볼릭 링크를 만드는 대신 `target` 옵션을 사용해 시크릿의 사용자 지정 위치를 지정할 수 있습니다. 아래 예는 심볼릭 링크를 사용하지 않고 컨테이너 안의 `/etc/nginx/conf.d/site.conf`에서 `site.conf` 시크릿을 사용할 수 있게 하는 방법을 보여 줍니다.

    ```console
    $ docker service create \
         --name nginx \
         --secret site.key \
         --secret site.crt \
         --secret source=site.conf,target=/etc/nginx/conf.d/site.conf \
         --publish published=3000,target=443 \
         nginx:latest \
         sh -c "exec nginx -g 'daemon off;'"
    ```

    `site.key`와 `site.crt` 시크릿은 사용자 지정 `target` 위치를 설정하지 않은 축약 구문을 사용합니다. 짧은 구문은 시크릿을 `/run/secrets/에 시크릿과 같은 이름으로 마운트합니다. 실행 중인 컨테이너 안에는 이제 다음 파일 세 개가 있습니다.

    - `/run/secrets/site.key`
    - `/run/secrets/site.crt`
    - `/etc/nginx/conf.d/site.conf`

4. Nginx 서비스가 실행 중인지 확인합니다.

    ```console
    $ docker service ls

    ID            NAME   MODE        REPLICAS  IMAGE
    zeskcec62q24  nginx  replicated  1/1       nginx:latest

    $ docker service ps nginx

    NAME                  IMAGE         NODE  DESIRED STATE  CURRENT STATE          ERROR  PORTS
    nginx.1.9ls3yo9ugcls  nginx:latest  moby  Running        Running 3 minutes ago
    ```

5. 서비스가 작동하는지 확인합니다. Nginx 서버에 접근할 수 있고 올바른 TLS 인증서가 사용되어야 합니다.

    ```console
    $ curl --cacert root-ca.crt https://localhost:3000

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

    <p>For online documentation and support. refer to
    <a href="https://nginx.org">nginx.org</a>.<br/>
    Commercial support is available at
    <a href="https://www.nginx.com">nginx.com</a>.</p>

    <p><em>Thank you for using nginx.</em></p>
    </body>
    </html>
    ```

    ```console
    $ openssl s_client -connect localhost:3000 -CAfile root-ca.crt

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

6. 이 예를 실행한 뒤 정리하려면 `nginx` 서비스와 저장된 시크릿을 제거합니다.

    ```console
    $ docker service rm nginx

    $ docker secret rm site.crt site.key site.conf
    ```

### 고급 예: WordPress 서비스에서 시크릿 사용하기

이 예에서는 사용자 지정 root 비밀번호로 단일 노드 MySQL 서비스를 만들고, 자격 증명을 시크릿으로 추가하고, 이 자격 증명을 사용해 MySQL에 연결하는 단일 노드 WordPress 서비스를 만듭니다. [다음 예](#example-rotate-a-secret)는 이 예를 바탕으로 MySQL 비밀번호를 교체하고 WordPress 서비스가 계속 MySQL에 연결할 수 있도록 서비스를 업데이트하는 방법을 보여 줍니다.

이 예는 Docker 시크릿을 사용해 민감한 자격 증명을 이미지에 저장하거나 명령줄에 직접 전달하지 않도록 하는 몇 가지 기법을 보여 줍니다.

!!! note "Note"

    이 예에서는 단순하게 설명하기 위해 단일 엔진 Swarm을 사용하고 단일 노드 MySQL 서비스를 사용합니다. 단일 MySQL 서버 인스턴스는 단순히 복제 서비스를 사용해 확장할 수 없고, MySQL 클러스터를 설정하는 것은 이 예의 범위를 벗어나기 때문입니다.

    또한 MySQL root 암호를 변경하는 것은 디스크의 파일을 변경하는 것만큼 간단하지 않습니다. MySQL에서 비밀번호를 변경하려면 쿼리나 `mysqladmin` 명령을 사용해야 합니다.

1. MySQL용 무작위 영숫자 비밀번호를 생성하고 `docker secret create` 명령을 사용해 `mysql_password`라는 이름의 Docker 시크릿으로 저장합니다. 비밀번호를 더 짧거나 길게 만들려면 `openssl` 명령의 마지막 인수를 조정합니다. 이는 비교적 무작위인 비밀번호를 만드는 한 가지 방법일 뿐입니다. 원한다면 다른 명령을 사용해 비밀번호를 생성할 수 있습니다.

    !!! note "Note"

        시크릿을 만든 후에는 업데이트할 수 없습니다. 제거하고 다시 만들 수만 있으며, 서비스가 사용 중인 시크릿은 제거할 수 없습니다. 그러나 `docker service update`를 사용해 실행 중인 서비스의 시크릿 접근 권한을 부여하거나 취소할 수 있습니다. 시크릿을 업데이트할 수 있어야 한다면 시크릿 이름에 버전 구성 요소를 추가하는 것을 고려하세요. 그러면 나중에 새 버전을 추가하고, 새 버전을 사용하도록 서비스를 업데이트한 다음, 이전 버전을 제거할 수 있습니다.

    마지막 인수는 `-`로 설정되어 있으며, 이는 입력을 표준 입력에서 읽는다는 것을 나타냅니다.

    ```console
    $ openssl rand -base64 20 | docker secret create mysql_password -

    l1vinzevzhj4goakjap5ya409
    ```

    반환되는 값은 비밀번호가 아니라 시크릿의 ID입니다. 이 튜토리얼의 나머지 부분에서는 ID 출력을 생략합니다.

    MySQL `root` 사용자용 두 번째 시크릿을 생성합니다. 이 시크릿은 나중에 만드는 WordPress 서비스와 공유하지 않습니다. `mysql` 서비스를 부트스트랩하는 데만 필요합니다.

    ```console
    $ openssl rand -base64 20 | docker secret create mysql_root_password -
    ```

    `docker secret ls`를 사용해 Docker가 관리하는 시크릿을 나열합니다.

    ```console
    $ docker secret ls

    ID                          NAME                  CREATED             UPDATED
    l1vinzevzhj4goakjap5ya409   mysql_password        41 seconds ago      41 seconds ago
    yvsczlx9votfw3l0nz5rlidig   mysql_root_password   12 seconds ago      12 seconds ago
    ```

    시크릿은 Swarm의 암호화된 Raft 로그에 저장됩니다.

2. MySQL 서비스와 WordPress 서비스 사이의 통신에 사용할 사용자 정의 오버레이 네트워크를 만듭니다. MySQL 서비스를 외부 호스트나 컨테이너에 노출할 필요가 없습니다.

    ```console
    $ docker network create -d overlay mysql_private
    ```

3. MySQL 서비스를 만듭니다. MySQL 서비스의 특징은 다음과 같습니다.

    - 규모가 `1`로 설정되어 있으므로 MySQL 태스크가 하나만 실행됩니다. MySQL의 부하 분산은 독자의 과제로 남겨 두며, 단순히 서비스를 확장하는 것 이상의 작업이 필요합니다.
    - `mysql_private` 네트워크의 다른 컨테이너에서만 도달할 수 있습니다.
    - `mydata` 볼륨을 사용해 MySQL 데이터를 저장하므로 `mysql` 서비스가 다시 시작되어도 데이터가 유지됩니다.
    - 시크릿은 각각 `/run/secrets/mysql_password`와 `/run/secrets/mysql_root_password`에 `tmpfs` 파일 시스템으로 마운트됩니다. 환경 변수로 노출되지 않으며, `docker commit` 명령을 실행해도 이미지에 커밋될 수 없습니다. `mysql_password` 시크릿은 권한이 없는 WordPress 컨테이너가 MySQL에 연결하는 데 사용하는 시크릿입니다.
    - 환경 변수 `MYSQL_PASSWORD_FILE`과 `MYSQL_ROOT_PASSWORD_FILE`이 `/run/secrets/mysql_password`와 `/run/secrets/mysql_root_password` 파일을 가리키도록 설정합니다. `mysql` 이미지는 시스템 데이터베이스를 처음 초기화할 때 이 파일에서 비밀번호 문자열을 읽습니다. 그 후 비밀번호는 MySQL 시스템 데이터베이스 자체에 저장됩니다.
    - 환경 변수 `MYSQL_USER`와 `MYSQL_DATABASE`를 설정합니다. 컨테이너가 시작될 때 `wordpress`라는 새 데이터베이스가 만들어지며, `wordpress` 사용자는 이 데이터베이스에 대해서만 전체 권한을 갖습니다. 이 사용자는 데이터베이스를 만들거나 삭제할 수 없고 MySQL 구성을 변경할 수도 없습니다.

        ```console
        $ docker service create \
             --name mysql \
             --replicas 1 \
             --network mysql_private \
             --mount type=volume,source=mydata,destination=/var/lib/mysql \
             --secret source=mysql_root_password,target=mysql_root_password \
             --secret source=mysql_password,target=mysql_password \
             -e MYSQL_ROOT_PASSWORD_FILE="/run/secrets/mysql_root_password" \
             -e MYSQL_PASSWORD_FILE="/run/secrets/mysql_password" \
             -e MYSQL_USER="wordpress" \
             -e MYSQL_DATABASE="wordpress" \
             mysql:latest
        ```

4. `docker service ls` 명령을 사용해 `mysql` 컨테이너가 실행 중인지 확인합니다.

    ```console
    $ docker service ls

    ID            NAME   MODE        REPLICAS  IMAGE
    wvnh0siktqr3  mysql  replicated  1/1       mysql:latest
    ```

5. 이제 MySQL이 설정되었으므로 MySQL 서비스에 연결하는 WordPress 서비스를 만듭니다. WordPress 서비스의 특징은 다음과 같습니다.

    - 규모가 `1`로 설정되어 있으므로 WordPress 태스크가 하나만 실행됩니다. WordPress 세션 데이터를 컨테이너 파일 시스템에 저장하는 데 따른 제한 때문에 WordPress의 부하 분산은 독자의 과제로 남겨 둡니다.
    - 외부 호스트에서 접근할 수 있도록 호스트 머신의 30000번 포트에 WordPress를 노출합니다. 호스트 머신의 80번 포트에서 웹 서버가 실행되고 있지 않다면 대신 80번 포트를 노출할 수 있습니다.
    - `mysql` 컨테이너와 통신할 수 있도록 `mysql_private` 네트워크에 연결하고, 모든 Swarm 노드에서 80번 포트를 30000번 포트에 게시합니다.
    - `mysql_password` 시크릿에 접근할 수 있지만 컨테이너 안에서 다른 대상 파일 이름을 지정합니다. WordPress 컨테이너는 마운트 지점 `/run/secrets/wp_db_password`를 사용합니다.
    - 환경 변수 `WORDPRESS_DB_PASSWORD_FILE`을 시크릿이 마운트된 파일 경로로 설정합니다. WordPress 서비스는 그 파일에서 MySQL 비밀번호 문자열을 읽어 `wp-config.php` 구성 파일에 추가합니다.
    - 사용자 이름 `wordpress`와 `/run/secrets/wp_db_password`의 비밀번호를 사용해 MySQL 컨테이너에 연결하고, `wordpress` 데이터베이스가 아직 없으면 만듭니다.
    - 서비스가 다시 시작되어도 테마와 플러그인 같은 파일이 유지되도록 데이터를 `wpdata`라는 볼륨에 저장합니다.

    ```console
    $ docker service create \
         --name wordpress \
         --replicas 1 \
         --network mysql_private \
         --publish published=30000,target=80 \
         --mount type=volume,source=wpdata,destination=/var/www/html \
         --secret source=mysql_password,target=wp_db_password \
         -e WORDPRESS_DB_USER="wordpress" \
         -e WORDPRESS_DB_PASSWORD_FILE="/run/secrets/wp_db_password" \
         -e WORDPRESS_DB_HOST="mysql:3306" \
         -e WORDPRESS_DB_NAME="wordpress" \
         wordpress:latest
    ```

6. `docker service ls`와 `docker service ps` 명령을 사용해 서비스가 실행 중인지 확인합니다.

    ```console
    $ docker service ls

    ID            NAME       MODE        REPLICAS  IMAGE
    wvnh0siktqr3  mysql      replicated  1/1       mysql:latest
    nzt5xzae4n62  wordpress  replicated  1/1       wordpress:latest
    ```

    ```console
    $ docker service ps wordpress

    ID            NAME         IMAGE             NODE  DESIRED STATE  CURRENT STATE           ERROR  PORTS
    aukx6hgs9gwc  wordpress.1  wordpress:latest  moby  Running        Running 52 seconds ago   
    ```

    WordPress가 시크릿을 구성 파일 `wp-config.php`에 복사했으므로, 이 시점에서 실제로 WordPress 서비스의 `mysql_password` 시크릿 접근 권한을 취소해도 됩니다. 나중에 MySQL 비밀번호를 교체할 때 사용하므로 지금은 그렇게 하지 마세요.

7. 어떤 Swarm 노드에서든 `http://localhost:30000/`에 접근해 웹 기반 마법사를 사용하여 WordPress를 설정합니다. 이 설정은 모두 MySQL `wordpress` 데이터베이스에 저장됩니다. WordPress는 WordPress 사용자의 비밀번호를 자동으로 생성하며, 이는 WordPress가 MySQL에 접근하는 데 사용하는 비밀번호와는 완전히 다릅니다. 이 비밀번호를 비밀번호 관리자 등에 안전하게 저장하세요. [시크릿을 교체](#example-rotate-a-secret)한 뒤 WordPress에 로그인하는 데 필요합니다.

    블로그 게시물을 한두 개 작성하고 WordPress 플러그인이나 테마를 설치해, WordPress가 완전히 작동하고 서비스가 다시 시작되어도 상태가 저장되는지 확인해 보세요.

8. MySQL root 비밀번호를 교체하는 방법을 보여 주는 다음 예로 진행하려면 서비스나 시크릿을 정리하지 마세요.

### 예: 시크릿 교체하기

이 예는 앞의 예를 바탕으로 합니다. 이 시나리오에서는 새 MySQL 비밀번호로 새 시크릿을 만들고, 이를 사용하도록 `mysql`과 `wordpress` 서비스를 업데이트한 다음, 이전 시크릿을 제거합니다.

!!! note "Note"

    MySQL 데이터베이스의 비밀번호를 변경하려면 단순히 환경 변수나 파일 하나를 변경하는 것과 달리 추가 쿼리나 명령을 실행해야 합니다. 이미지는 데이터베이스가 아직 없는 경우에만 MySQL 비밀번호를 설정하고, MySQL은 기본적으로 비밀번호를 MySQL 데이터베이스 안에 저장하기 때문입니다. 비밀번호나 다른 시크릿을 교체하려면 Docker 외부에서 추가 단계가 필요할 수 있습니다.

1. 새 비밀번호를 만들고 `mysql_password_v2`라는 시크릿으로 저장합니다.

    ```console
    $ openssl rand -base64 20 | docker secret create mysql_password_v2 -
    ```

2. MySQL 서비스를 업데이트해 이전 시크릿과 새 시크릿 모두에 접근할 수 있게 합니다. 시크릿을 업데이트하거나 이름을 바꿀 수는 없지만, 시크릿을 취소하고 새 대상 파일 이름을 사용해 접근 권한을 부여할 수 있다는 점을 기억하세요.

    ```console
    $ docker service update \
         --secret-rm mysql_password mysql

    $ docker service update \
         --secret-add source=mysql_password,target=old_mysql_password \
         --secret-add source=mysql_password_v2,target=mysql_password \
         mysql
    ```

    서비스를 업데이트하면 서비스가 다시 시작됩니다. MySQL 서비스가 두 번째로 다시 시작되면 `/run/secrets/old_mysql_password`에서 이전 시크릿에, `/run/secrets/mysql_password`에서 새 시크릿에 접근할 수 있습니다.

    이제 MySQL 서비스가 이전 시크릿과 새 시크릿 모두에 접근할 수 있지만, WordPress 사용자의 MySQL 비밀번호는 아직 변경되지 않았습니다.

    !!! note "Note"

        이 예에서는 MySQL `root` 비밀번호를 교체하지 않습니다.

3. 이제 `mysqladmin` CLI를 사용해 `wordpress` 사용자의 MySQL 비밀번호를 변경합니다. 이 명령은 `/run/secrets`의 파일에서 이전 비밀번호와 새 비밀번호를 읽지만, 명령줄에 노출하거나 셸 기록에 저장하지 않습니다.

    WordPress가 MySQL에 연결할 수 없게 되므로 이 작업을 빠르게 수행하고 다음 단계로 넘어가세요.

    먼저 `mysql` 컨테이너 태스크의 ID를 찾습니다.

    ```console
    $ docker ps --filter name=mysql -q

    c7705cf6176f
    ```

    아래 명령에서 ID를 바꾸거나, 셸 확장을 사용해 모든 작업을 한 단계로 수행하는 두 번째 방법을 사용합니다.

    ```console
    $ docker container exec <CONTAINER_ID> \
        bash -c 'mysqladmin --user=wordpress --password="$(< /run/secrets/old_mysql_password)" password "$(< /run/secrets/mysql_password)"'
    ```

    또는 다음과 같이 합니다.

    ```console
    $ docker container exec $(docker ps --filter name=mysql -q) \
        bash -c 'mysqladmin --user=wordpress --password="$(< /run/secrets/old_mysql_password)" password "$(< /run/secrets/mysql_password)"'
    ```

4. 대상 경로를 `/run/secrets/wp_db_password`로 유지하면서 새 비밀번호를 사용하도록 `wordpress` 서비스를 업데이트합니다. 이렇게 하면 WordPress 서비스의 롤링 재시작이 트리거되고 새 시크릿이 사용됩니다.

    ```console
    $ docker service update \
         --secret-rm mysql_password \
         --secret-add source=mysql_password_v2,target=wp_db_password \
         wordpress    
    ```

5. 어떤 Swarm 노드에서든 <http://localhost:30000/>을 다시 열어 WordPress가 동작하는지 확인합니다. 이전 작업에서 WordPress 마법사를 진행할 때의 WordPress 사용자 이름과 비밀번호를 사용합니다.

    작성한 블로그 게시물이 아직 있는지 확인하고, 구성 값을 변경했다면 변경된 상태로 유지되는지 확인합니다.

6. MySQL 서비스에서 이전 시크릿 접근 권한을 취소하고 Docker에서 이전 시크릿을 제거합니다.

    ```console
    $ docker service update \
         --secret-rm mysql_password \
         mysql

    $ docker secret rm mysql_password
    ```

7. 다음 명령을 실행해 WordPress 서비스, MySQL 컨테이너, `mydata`와 `wpdata` 볼륨, Docker 시크릿을 제거합니다.

    ```console
    $ docker service rm wordpress mysql

    $ docker volume rm mydata wpdata

    $ docker secret rm mysql_password_v2 mysql_root_password
    ```

## 이미지에 Docker 시크릿 지원 추가하기

서비스로 배포할 수 있고 자격 증명 같은 민감한 데이터를 환경 변수로 필요로 하는 컨테이너를 개발한다면, Docker 시크릿을 활용하도록 이미지를 조정하는 것을 고려하세요. 한 가지 방법은 컨테이너를 만들 때 이미지에 전달하는 각 매개변수를 파일에서도 읽을 수 있게 하는 것입니다.

위 예에서 사용한 [wordpress](https://github.com/docker-library/wordpress/) 이미지처럼 [Docker 라이브러리](https://github.com/docker-library/)에 있는 많은 Docker 공식 이미지가 이런 방식으로 업데이트되었습니다.

WordPress 컨테이너를 시작할 때는 필요한 매개변수를 환경 변수로 설정해 제공합니다. WordPress 이미지는 `WORDPRESS_DB_PASSWORD`처럼 WordPress의 중요한 데이터가 들어 있는 환경 변수에 파일에서 값을 읽을 수 있는 변형(`WORDPRESS_DB_PASSWORD_FILE`)도 있도록 업데이트되었습니다. 이 전략은 하위 호환성을 유지하면서, 정보를 직접 전달받는 대신 Docker가 관리하는 시크릿에서 컨테이너가 정보를 읽을 수 있게 합니다.

!!! note "Note"

    Docker 시크릿은 환경 변수를 직접 설정하지 않습니다. 환경 변수는 컨테이너 사이에 의도치 않게 유출될 수 있으므로(예: `--link`를 사용하는 경우) 이는 의도적인 결정이었습니다.

## Compose에서 시크릿 사용하기

```yaml

services:
   db:
     image: mysql:latest
     volumes:
       - db_data:/var/lib/mysql
     environment:
       MYSQL_ROOT_PASSWORD_FILE: /run/secrets/db_root_password
       MYSQL_DATABASE: wordpress
       MYSQL_USER: wordpress
       MYSQL_PASSWORD_FILE: /run/secrets/db_password
     secrets:
       - db_root_password
       - db_password

   wordpress:
     depends_on:
       - db
     image: wordpress:latest
     ports:
       - "8000:80"
     environment:
       WORDPRESS_DB_HOST: db:3306
       WORDPRESS_DB_USER: wordpress
       WORDPRESS_DB_PASSWORD_FILE: /run/secrets/db_password
     secrets:
       - db_password


secrets:
   db_password:
     file: db_password.txt
   db_root_password:
     file: db_root_password.txt

volumes:
    db_data:
```

이 예는 Compose 파일에서 시크릿 두 개를 사용해 간단한 WordPress 사이트를 만듭니다.

최상위 요소 `secrets`는 `db_password`와 `db_root_password`라는 시크릿 두 개를 정의합니다.

배포할 때 Docker는 이 두 시크릿을 만들고 Compose 파일에 지정된 파일의 내용으로 채웁니다.

`db` 서비스는 두 시크릿을 모두 사용하고 `wordpress`는 하나를 사용합니다.

배포하면 Docker는 서비스의 `/run/secrets/<secret_name>` 아래에 파일을 마운트합니다. 이 파일은 디스크에 저장되지 않고 메모리에서 관리됩니다.

각 서비스는 환경 변수를 사용해 서비스가 시크릿 데이터를 찾을 위치를 지정합니다.

시크릿의 짧은 구문과 긴 구문에 대한 자세한 내용은 [Compose 사양](../../reference/compose-file/secrets.md)에서 확인할 수 있습니다.
