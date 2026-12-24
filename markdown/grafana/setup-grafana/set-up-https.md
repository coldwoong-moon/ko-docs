<!-- 원문: https://grafana.com/docs/grafana/latest/setup-grafana/set-up-https/ | Grafana 13.4.1 | 라이선스: AGPL-3.0 | 번역 상태: 완료 -->

# 안전한 웹 트래픽을 위한 Grafana HTTPS 설정하기

웹을 통해 Grafana UI에 접근할 때는 로그인 자격 증명과 가져온 메트릭 데이터를 포함한 Grafana와 최종 사용자 간의 통신이 암호화되도록 HTTPS를 설정하는 것이 중요합니다.

인터넷에서 안전한 트래픽을 보장하려면 Grafana에 암호화를 위한 키와 사이트의 신원을 확인하기 위한 [SSL(Secure Socket Layer) 인증서](https://www.kaspersky.com/resource-center/definitions/what-is-a-ssl-certificate)가 있어야 합니다.

다음 그림은 연결이 안전함을 확인해 주는 브라우저의 자물쇠 아이콘을 보여 줍니다.

[그림: 안전한 HTTPS 연결](https://grafana.com/media/docs/grafana/https-config/screenshot-secure-https.png)

이 주제에서는 다음 방법을 보여 줍니다.

1. 인증서와 키 얻기
2. Grafana HTTPS 설정하기
3. Grafana 서버 다시 시작하기

## 시작하기 전에

이 지침을 따르려면 다음이 필요합니다.

- 시스템에 대한 셸 접근 권한과, root 또는 관리자로 작업을 수행할 수 있는 `sudo` 권한이 있어야 합니다.
- CA 서명 옵션의 경우 소유하고 있으며 사용 중인 머신과 연결된 도메인 이름이 필요합니다.

## 인증서와 키 얻기

인증서와 키는 두 가지 방법 중 하나로 얻을 수 있습니다. 더 빠르고 쉬운 *자체 서명* 옵션은 사용자가 사이트를 방문할 때마다 수락해야 하는 브라우저 경고를 표시할 수 있습니다. 인증 기관(CA) 서명 옵션은 완료하는 데 더 많은 단계가 필요하지만 브라우저가 완전히 신뢰할 수 있습니다. 두 옵션의 차이에 대해 더 알아보려면 [자체 서명 CA와 자체 서명 인증서의 차이](https://www.baeldung.com/cs/self-signed-ca-vs-certificate)를 참고하세요.

### 자체 서명 인증서 생성하기

이 섹션에서는 `openssl` 도구를 사용하여 명령줄에서 필요한 모든 파일을 생성하는 방법을 보여 줍니다.

1. 다음 명령을 실행하여 트래픽을 복호화하는 데 사용되는 2048비트 RSA 개인 키를 생성합니다.

    ```bash
    sudo openssl genrsa -out /etc/grafana/grafana.key 2048
    ```

1. 다음 명령을 실행하여 이전 단계의 개인 키로 인증서를 생성합니다.

    ```bash
    sudo openssl req -new -key /etc/grafana/grafana.key -out /etc/grafana/grafana.csr
    ```

    메시지가 표시되면 정규화된 도메인 이름, 이메일 주소, 국가 코드 등이 포함될 수 있는 질문에 답합니다. 다음 예제는 표시되는 메시지와 비슷합니다.

    ```
    You are about to be asked to enter information that will be incorporated
    into your certificate request.
    What you are about to enter is what is called a Distinguished Name or a DN.
    There are quite a few fields but you can leave some blank
    For some fields there will be a default value,
    If you enter '.', the field will be left blank.
    -----
    Country Name (2 letter code) [AU]:US
    State or Province Name (full name) [Some-State]:Virginia
    Locality Name (eg, city) []:Richmond
    Organization Name (eg, company) [Internet Pty Ltd]:
    Organizational Unit Name (eg, section) []:
    Common Name (e.g. server FQDN or YOUR name) []:subdomain.mysite.com
    Email Address []:me@mysite.com

    Please enter the following 'extra' attributes
    to be sent with your certificate request
    A challenge password []:
    An optional company name []:
    ```

1. 다음 명령을 실행하여 유효 기간이 365일인 인증서에 개인 키로 자체 서명합니다.

    ```bash
    sudo openssl x509 -req -days 365 -in /etc/grafana/grafana.csr -signkey /etc/grafana/grafana.key -out /etc/grafana/grafana.crt
    ```

1. 다음 명령을 실행하여 파일에 적절한 권한을 설정합니다.

    ```bash
    sudo chown grafana:grafana /etc/grafana/grafana.crt
    sudo chown grafana:grafana /etc/grafana/grafana.key
    sudo chmod 400 /etc/grafana/grafana.key /etc/grafana/grafana.crt
    ```

    **참고**: 이러한 파일을 사용할 때 제3자가 인증서를 신뢰하지 않으므로 브라우저가 결과 웹사이트에 대해 경고를 표시할 수 있습니다. 브라우저에 신뢰 경고가 표시되지만 연결은 암호화된 상태로 유지됩니다.

    다음 그림은 안전하지 않은 HTTP 연결을 보여 줍니다.

    [그림: 안전하지 않은 HTTPS 연결](https://grafana.com/media/docs/grafana/https-config/screenshot-insecure-https.png)

### LetsEncrypt에서 서명된 인증서 얻기

[LetsEncrypt](https://letsencrypt.org/)는 무료로 인증서를 제공하는 비영리 인증 기관입니다. 서명된 인증서를 위해 이용할 수 있는 회사와 인증 기관(CA)은 여러 곳이 있습니다. 인증서를 생성하는 원칙은 제공업체에 따라 조금씩 다를 수 있지만 대체로 같습니다.

LetsEncrypt는 무료이므로 이 섹션의 예제에서는 이를 사용합니다.

!!! note

    이 섹션에서 제공하는 지침은 Debian 기반 Linux 시스템을 위한 것입니다. 다른 배포판과 운영 체제는 [certbot 지침](https://certbot.eff.org/instructions)을 참고하세요. 또한 이 지침을 따르려면 직접 관리하는 도메인 이름이 있어야 합니다. Amazon EC2나 DynDNS 제공업체의 이름 같은 동적 도메인 이름은 작동하지 않습니다.

#### `snapd`와 `certbot` 설치하기

`certbot`은 LetsEncrypt 인증서를 관리하는 데 사용하는 오픈 소스 프로그램이고, `snapd`는 `certbot`을 실행하고 인증서를 설치하는 것을 돕는 도구입니다.

1. `snapd`를 설치하려면 다음 명령을 실행합니다.

    ```bash
    sudo apt-get install snapd
    sudo snap install core; sudo snap refresh core
    ```

1. 다음 명령을 실행하여 설치합니다.

    ```bash
    sudo apt-get remove certbot
    sudo snap install --classic certbot
    sudo ln -s /snap/bin/certbot /usr/bin/certbot
    ```

    이 명령은 다음을 수행합니다.

    - 패키지 관리자를 사용하여 설치된 `certbot`이 있으면 시스템에서 제거합니다.
    - `snapd`를 사용하여 `certbot`을 설치합니다.

#### `certbot`으로 인증서 생성하기

`sudo certbot certonly --standalone` 명령은 인증서를 생성하기 전에 질문에 답하라는 메시지를 표시합니다. 이 과정에서 LetsEncrypt가 호스트와의 통신을 확인하는 데 사용하는 서비스를 `80` 포트에서 일시적으로 엽니다.

`certbot`으로 인증서를 생성하려면 다음 단계를 완료합니다.

1. 해당하는 방화벽 규칙에서 `80` 포트 트래픽이 허용되는지 확인합니다.

1. 다음 명령을 실행하여 인증서를 생성합니다.

    ```bash
    $ sudo certbot certonly --standalone

    Saving debug log to /var/log/letsencrypt/letsencrypt.log
    Enter email address (used for urgent renewal and security notices)
    (Enter 'c' to cancel): me@mysite.com

    - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - -
    Please read the Terms of Service at
    https://letsencrypt.org/documents/LE-SA-v1.3-September-21-2022.pdf. You must
    agree in order to register with the ACME server. Do you agree?
    - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - -
    (Y)es/(N)o: y

    - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - -
    Would you be willing, once your first certificate is successfully issued, to
    share your email address with the Electronic Frontier Foundation, a founding
    partner of the Let’s Encrypt project and the non-profit organization that
    develops Certbot? We’d like to send you email about our work encrypting the web,
    EFF news, campaigns, and ways to support digital freedom.
    - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - -
    (Y)es/(N)o: n
    Account registered.
    Please enter the domain name(s) you would like on your certificate (comma and/or
    space separated) (Enter 'c' to cancel): subdomain.mysite.com
    Requesting a certificate for subdomain.mysite.com

    Successfully received certificate.
    Certificate is saved at: /etc/letsencrypt/live/subdomain.mysite.com/fullchain.pem
    Key is saved at:         /etc/letsencrypt/live/subdomain.mysite.com/privkey.pem
    This certificate expires on 2023-06-20.
    These files will be updated when the certificate renews.
    Certbot has set up a scheduled task to automatically renew this certificate in the background.

    - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - -
    If you like Certbot, please consider supporting our work by:
    * Donating to ISRG / Let’s Encrypt:   https://letsencrypt.org/donate
    * Donating to EFF:                    https://eff.org/donate-le
    - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - -
    ```

#### Grafana에 심볼릭 링크 설정하기

심볼릭 링크(symlink)를 사용하면 `/etc/grafana` 디렉터리에 기존 LetsEncrypt 파일을 가리키는 포인터를 만들 수 있습니다. 파일을 복사하는 대신 심볼릭 링크를 사용하면 Grafana 설정을 다시 구성할 필요 없이 `certbot`을 사용하여 LetsEncrypt에서 인증서를 갱신하거나 업데이트된 인증서를 요청할 수 있습니다.

Grafana에 심볼릭 링크를 설정하려면 다음 명령을 실행합니다.

```bash
$ sudo ln -s /etc/letsencrypt/live/subdomain.mysite.com/privkey.pem /etc/grafana/grafana.key
$ sudo ln -s /etc/letsencrypt/live/subdomain.mysite.com/fullchain.pem /etc/grafana/grafana.crt
```

#### 권한 조정하기

Grafana는 보통 `grafana` Linux 그룹으로 실행되며, Grafana 서버 프로세스에 관련 파일을 읽을 권한이 있는지 확인해야 합니다. 읽기 권한이 없으면 HTTPS 서버가 제대로 시작되지 않습니다.

권한을 조정하려면 다음 단계를 수행합니다.

1. 다음 명령을 실행하여 파일에 적절한 권한과 그룹을 설정합니다.

    ```bash
    $ sudo chgrp -R grafana /etc/letsencrypt/*
    $ sudo chmod -R g+rx /etc/letsencrypt/*
    $ sudo chgrp -R grafana /etc/grafana/grafana.crt /etc/grafana/grafana.key
    $ sudo chmod 440 /etc/grafana/grafana.crt /etc/grafana/grafana.key
    ```

1. 다음 명령을 실행하여 `grafana` 그룹이 심볼릭 링크를 읽을 수 있는지 확인합니다.

    ```bash
    $ $ ls -l /etc/grafana/grafana.*

    lrwxrwxrwx 1 root grafana    67 Mar 22 14:15 /etc/grafana/grafana.crt -> /etc/letsencrypt/live/subdomain.mysite.com/fullchain.pem
    -rw-r----- 1 root grafana 54554 Mar 22 14:13 /etc/grafana/grafana.ini
    lrwxrwxrwx 1 root grafana    65 Mar 22 14:15 /etc/grafana/grafana.key -> /etc/letsencrypt/live/subdomain.mysite.com/privkey.pem
    ```

## Grafana HTTPS를 설정하고 Grafana 다시 시작하기

이 섹션에서는 만든 인증서를 포함하도록 `grafana.ini` 파일을 편집합니다. 이 파일을 찾을 수 있는 위치나 각 키의 의미를 확인하는 데 도움이 필요하면 [설정 파일 위치](https://grafana.com/docs/grafana/latest/setup-grafana/configure-grafana/#configuration-file-location)를 참고하세요.

Grafana HTTPS를 설정하고 Grafana를 다시 시작하려면 다음 단계를 완료합니다.

1. `grafana.ini` 파일을 열고 다음 설정 매개변수를 편집합니다.

    ```
    [server]
    http_addr =
    http_port = 3000
    domain = mysite.com
    root_url = https://subdomain.mysite.com:3000
    cert_key = /etc/grafana/grafana.key
    cert_file = /etc/grafana/grafana.crt
    enforce_domain = False
    protocol = https
    ```

    > **참고**: SSL 트래픽의 표준 포트는 443이며, Grafana의 기본 포트 3000 대신 사용할 수 있습니다. 이렇게 변경하면 번호가 낮은 특권 포트에 바인딩하기 위해 추가 운영 체제 권한이나 설정이 필요할 수 있습니다.

1. 선택 사항입니다. Grafana v11.2부터 암호화된 인증서를 사용하는 경우 `cert_pass` 설정 옵션에 복호화 비밀번호를 입력합니다.

1. 사용하는 환경에 맞게 `systemd`, `init.d` 또는 바이너리를 사용하여 [Grafana 서버를 다시 시작](start-restart-grafana.md#linux)합니다.

## 문제 해결

필요에 따라 다음 문제 해결 팁을 참고하세요.

### 인증서를 얻지 못함

`certbot` 과정이 실패할 수 있는 이유는 다음과 같습니다.

- LetsEncrypt에서 인증서를 얻으려면 LetsEncrypt가 머신과 통신할 수 있도록 80 포트가 열려 있는지 확인해야 합니다. 80 포트가 차단되어 있거나 방화벽이 활성화되어 있으면 교환이 실패하고 인증서를 받을 수 없습니다.
- LetsEncrypt는 도메인을 제어한다는 증명을 요구하므로, 직접 제어하지 않는 도메인의 인증서를 얻으려는 시도는 거부될 수 있습니다.

### Grafana는 시작되지만 HTTPS를 사용할 수 없음

HTTPS를 설정할 때 Grafana 로그에 다음 오류가 나타날 수 있습니다.

#### 권한 거부됨(Permission denied)

```
level=error msg="Stopped background service" service=*api.HTTPServer reason="open /etc/grafana/grafana.crt: permission denied"
```

##### 해결 방법

안전한 HTTPS 설정을 위해서는 암호화 키와 인증서의 권한을 가능한 한 제한하는 것이 중요합니다. 하지만 파일 권한이 너무 제한적이면 Grafana 프로세스가 필요한 파일에 접근하지 못해 HTTPS 설정이 성공하지 못할 수 있습니다. 앞에 나열된 지침을 다시 살펴보며 파일 권한을 다시 확인하고 다시 시도하세요.

#### 요청한 주소를 할당할 수 없음(Cannot assign requested address)

```
listen tcp 34.148.30.243:3000: bind: cannot assign requested address
```

##### 해결 방법

Grafana가 모든 인터페이스에 바인딩할 수 있도록 설정에서 `http_addr`이 비어 있는지 확인하세요. `http_addr`을 `subdomain.mysite.com` 같은 특정 하위 도메인으로 설정했다면, 네트워크 주소 변환 계층이 있어 Grafana 프로세스가 외부 주소에 바인딩하지 못할 수 있습니다.
