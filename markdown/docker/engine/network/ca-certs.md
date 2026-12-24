<!-- 원문: https://docs.docker.com/engine/network/ca-certs/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# Docker에서 CA 인증서 사용하기

!!! caution "Caution"

    프로덕션 컨테이너에서 중간자(MITM) CA 인증서를 사용할 때는 모범 사례를 따라야 합니다. 인증서가 침해되면 공격자가 민감한 데이터를 가로채거나, 신뢰할 수 있는 서비스를 스푸핑하거나, 중간자 공격을 수행할 수 있습니다. 진행하기 전에 보안 팀과 상의하세요.

회사에서 HTTPS 트래픽을 검사하는 프록시를 사용한다면 호스트 머신과 Docker 컨테이너나 이미지에 필요한 루트 인증서를 추가해야 할 수 있습니다. Docker와 컨테이너가 이미지를 가져오거나 네트워크 요청을 할 때 프록시의 인증서를 신뢰해야 하기 때문입니다.

호스트에 루트 인증서를 추가하면 (`docker pull` 같은) 모든 Docker 명령이 문제 없이 동작합니다. 컨테이너의 경우 빌드 과정이나 런타임에 컨테이너의 신뢰 저장소에 루트 인증서를 추가해야 합니다. 그러면 컨테이너 안에서 실행되는 애플리케이션이 보안 경고나 연결 실패 없이 프록시를 통해 통신할 수 있습니다.

## 호스트에 CA 인증서 추가하기

다음 절에서는 macOS나 Windows 호스트에 CA 인증서를 설치하는 방법을 설명합니다. Linux의 경우 배포판의 문서를 참고하세요.

### macOS

1. MITM 프록시 소프트웨어의 CA 인증서를 다운로드합니다.
2. **Keychain Access** 앱을 엽니다.
3. Keychain Access에서 **System**을 선택한 다음 **Certificates** 탭으로 전환합니다.
4. 다운로드한 인증서를 인증서 목록으로 끌어다 놓습니다. 메시지가 표시되면 비밀번호를 입력합니다.
5. 새로 추가된 인증서를 찾아 두 번 클릭하고 **Trust** 섹션을 펼칩니다.
6. 인증서를 **Always Trust**로 설정합니다. 메시지가 표시되면 비밀번호를 입력합니다.
7. Docker Desktop을 시작하고, Docker Desktop이 MITM 프록시를 사용하도록 구성되어 있다고 가정하고 `docker pull`이 동작하는지 확인합니다.

### Windows

Microsoft Management Console(MMC)과 웹 브라우저 가운데 무엇을 사용해 인증서를 설치할지 선택합니다.

=== "MMC"

    1. MITM 프록시 소프트웨어의 CA 인증서를 다운로드합니다.
    2. Microsoft Management Console(`mmc.exe`)을 엽니다.
    3. MMC에서 **Certificates Snap-In**을 추가합니다.

        1. **File** → **Add/Remove Snap-in**을 선택한 다음 **Certificates** → **Add >**를 선택합니다.
        2. **Computer Account**를 선택한 다음 **Next**를 선택합니다.
        3. **Local computer**를 선택한 다음 **Finish**를 선택합니다.

    4. CA 인증서를 가져옵니다.

        1. MMC에서 **Certificates (Local Computer)**를 펼칩니다.
        2. **Trusted Root Certification Authorities** 섹션을 펼칩니다.
        3. **Certificates**를 마우스 오른쪽 버튼으로 클릭하고 **All Tasks**와 **Import…**를 선택합니다.
        4. 안내에 따라 CA 인증서를 가져옵니다.

    5. **Finish**를 선택한 다음 **Close**를 선택합니다.
    6. Docker Desktop을 시작하고 `docker pull`이 성공하는지 확인합니다(Docker Desktop이 이미 MITM 프록시 서버를 사용하도록 구성되어 있다고 가정).

    !!! note "Note"

        사용 중인 SDK나 런타임/프레임워크에 따라 운영 체제의 신뢰 저장소에 CA 인증서를 추가하는 것 외에 추가 단계가 필요할 수 있습니다.

=== "Web browser"

    1. MITM 프록시 소프트웨어의 CA 인증서를 다운로드합니다.
    2. 웹 브라우저를 열고 **Settings**로 이동해 **Manage certificates**를 엽니다.
    3. **Trusted Root Certification Authorities** 탭을 선택합니다.
    4. **Import**를 선택한 다음 다운로드한 CA 인증서를 찾습니다.
    5. **Open**을 선택한 다음 **Place all certificates in the following store**를 선택합니다.
    6. **Trusted Root Certification Authorities**가 선택되어 있는지 확인하고 **Next**를 선택합니다.
    7. **Finish**를 선택한 다음 **Close**를 선택합니다.
    8. Docker Desktop을 시작하고 `docker pull`이 성공하는지 확인합니다(Docker Desktop이 이미 MITM 프록시 서버를 사용하도록 구성되어 있다고 가정).

## Linux 이미지와 컨테이너에 CA 인증서 추가하기

기업 프록시나 보안 서비스가 있는 환경처럼 내부 인증서나 사용자 지정 인증서에 의존하는 컨테이너화된 워크로드를 실행해야 한다면, 컨테이너가 이런 인증서를 신뢰하게 해야 합니다. 필요한 CA 인증서를 추가하지 않으면 컨테이너 안의 애플리케이션이 HTTPS 엔드포인트에 연결하려고 할 때 요청이 실패하거나 보안 경고가 발생할 수 있습니다.

빌드 시점에 [이미지에 CA 인증서를 추가](#add-certificates-to-images)하면 그 이미지에서 시작한 모든 컨테이너가 지정한 인증서를 신뢰하게 됩니다. 이는 프로덕션에서 내부 API, 데이터베이스, 다른 서비스에 원활하게 접근해야 하는 애플리케이션에 특히 중요합니다.

이미지를 다시 빌드할 수 없는 경우에는 대신 [컨테이너에 인증서를 직접 추가](#add-certificates-to-containers)할 수 있습니다. 하지만 런타임에 추가한 인증서는 컨테이너를 파기하거나 다시 만들면 유지되지 않으므로, 이 방법은 일반적으로 임시 수정이나 테스트 시나리오에 사용됩니다.

## 이미지에 인증서 추가하기

!!! note "Note"

    다음 명령은 Ubuntu 베이스 이미지용입니다. 빌드에서 다른 Linux 배포판을 사용한다면 패키지 관리에 해당하는 명령(`apt-get`, `update-ca-certificates` 등)을 사용하세요.

컨테이너 이미지를 빌드할 때 CA 인증서를 추가하려면 Dockerfile에 다음 지시어를 추가합니다.

```dockerfile
# Install the ca-certificate package
RUN apt-get update && apt-get install -y ca-certificates
# Copy the CA certificate from the context to the build container
COPY your_certificate.crt /usr/local/share/ca-certificates/
# Update the CA certificates in the container
RUN update-ca-certificates
```

### 컨테이너에 인증서 추가하기

!!! note "Note"

    다음 명령은 Ubuntu 기반 컨테이너용입니다. 컨테이너가 다른 Linux 배포판을 사용한다면 패키지 관리에 해당하는 명령(`apt-get`, `update-ca-certificates` 등)을 사용하세요.

실행 중인 Linux 컨테이너에 CA 인증서를 추가하려면 다음과 같이 합니다.

1. MITM 프록시 소프트웨어의 CA 인증서를 다운로드합니다.
2. 인증서가 `.crt`가 아닌 형식이면 `.crt` 형식으로 변환합니다.

    ```console title="Example command"
    $ openssl x509 -in cacert.der -inform DER -out myca.crt
    ```

3. 실행 중인 컨테이너로 인증서를 복사합니다.

    ```console
    $ docker cp myca.crt <containerid>:/tmp
    ```

4. 컨테이너에 연결합니다.

    ```console
    $ docker exec -it <containerid> sh
    ```

5. `ca-certificates` 패키지가 설치되어 있는지 확인합니다(인증서를 업데이트하는 데 필요).

    ```console
    # apt-get update && apt-get install -y ca-certificates
    ```

6. 인증서를 CA 인증서의 올바른 위치로 복사합니다.

    ```console
    # cp /tmp/myca.crt /usr/local/share/ca-certificates/root_cert.crt
    ```

7. CA 인증서를 업데이트합니다.

    ```console
    # update-ca-certificates
    ```

    ```plaintext title="Example output"
    Updating certificates in /etc/ssl/certs...
    rehash: warning: skipping ca-certificates.crt, it does not contain exactly one certificate or CRL
    1 added, 0 removed; done.
    ```

8. 컨테이너가 MITM 프록시를 통해 통신할 수 있는지 확인합니다.

    ```console
    # curl https://example.com
    ```

    ```plaintext title="Example output"
    <!doctype html>
    <html>
    <head>
        <title>Example Domain</title>
    ...
    ```
