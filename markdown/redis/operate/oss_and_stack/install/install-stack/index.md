<!-- 원문: https://redis.io/docs/latest/operate/oss_and_stack/install/install-stack/ | Redis  | 라이선스: CC BY-NC-SA 4.0 | 번역 상태: 완료 -->

# Redis Open Source 설치

Docker, Linux, macOS, Windows(Docker만 사용)에 Redis Open Source 설치하기

## Docker로 빠르게 시작하기

Redis를 실행하는 가장 빠른 방법은 Docker를 사용하는 것입니다.

```bash
docker run -d --name redis -p 6379:6379 redis
```

데이터 영속성, 사용자 지정 구성, `redis-cli`로 연결하기를 포함한 자세한 내용은 [Docker 페이지](docker.md)를 참고하세요.

---

## 플랫폼에 설치하기

=== "Linux"

    #### APT: Ubuntu / Debian

    ```bash
    sudo apt-get install lsb-release curl gpg
    curl -fsSL https://packages.redis.io/gpg | sudo gpg --dearmor -o /usr/share/keyrings/redis-archive-keyring.gpg
    sudo chmod 644 /usr/share/keyrings/redis-archive-keyring.gpg
    echo "deb [signed-by=/usr/share/keyrings/redis-archive-keyring.gpg] https://packages.redis.io/deb $(lsb_release -cs) main" | sudo tee /etc/apt/sources.list.d/redis.list
    sudo apt-get update
    sudo apt-get install redis
    ```

    [전체 APT 설치 가이드](apt.md)

    ---

    #### RPM: Rocky Linux / AlmaLinux

    `/etc/yum.repos.d/redis.repo`를 만드세요(상황에 맞게 `rockylinux9` 또는 `rockylinux8` 사용).

    ```ini
    [Redis]
    name=Redis
    baseurl=http://packages.redis.io/rpm/rockylinux9
    enabled=1
    gpgcheck=1
    ```

    그런 다음 다음을 실행하세요.

    ```bash
    curl -fsSL https://packages.redis.io/gpg > /tmp/redis.key
    sudo rpm --import /tmp/redis.key
    sudo yum install redis
    ```

    [전체 RPM 설치 가이드](https://redis.io/docs/latest/operate/oss_and_stack/install/install-stack/rpm/)

    ---

    #### Snap: Ubuntu

    ```bash
    sudo apt update
    sudo apt install redis-tools
    sudo snap install redis
    ```

    [전체 Snap 설치 가이드](https://redis.io/docs/latest/operate/oss_and_stack/install/install-stack/snap/)

    ---

    #### Docker

    ```bash
    docker run -d --name redis -p 6379:6379 redis
    ```

    [전체 Docker 설치 가이드](docker.md)

=== "macOS"

    #### Homebrew

    ```bash
    brew install redis
    ```

    Redis를 시작하세요.

    ```bash
    brew services start redis
    ```

    [전체 Homebrew 설치 가이드](https://redis.io/docs/latest/operate/oss_and_stack/install/install-stack/homebrew/)

    ---

    #### Docker

    ```bash
    docker run -d --name redis -p 6379:6379 redis
    ```

    [전체 Docker 설치 가이드](docker.md)

=== "Windows"

    #### Docker (PowerShell)

    Docker Desktop이 설치되어 있고 Linux 컨테이너를 실행하도록 구성되어 있는지 확인한 다음 PowerShell에서 다음을 실행하세요.

    ```powershell
    docker run -d --name redis -p 6379:6379 redis
    ```

    [전체 Windows / Docker 가이드](https://redis.io/docs/latest/operate/oss_and_stack/install/install-stack/windows/)

    ---

    #### Memurai(미리 보기)

    Redis Open Source 8.2 RC1의 미리 보기는 Windows 호환성을 위한 공식 Redis 파트너인 [Memurai](https://www.memurai.com/get-memurai)를 통해 Windows에서 사용할 수 있습니다.

---

최신 버전의 Redis Open Source는 다음 플랫폼에서 테스트되었습니다.

- Ubuntu 22.04(Jammy Jellyfish), 24.04(Noble Numbat), 26.04(Resolute Raccoon).
- Rocky Linux 8.10, 9.7, 10.1.
- AlmaLinux 8.10, 9.7, 10.1.
- Debian 12.13(Bookworm) 및 Debian 13.4(Trixie).
- Alpine 3.23.
- macOS 14.8.4(Sonoma), 15.7.4(Sequoia), 26.3(Tahoe) - Intel 프로세서와 ARM 프로세서 모두.

아래에 나열된 모든 플랫폼에 Redis Open Source를 설치할 수 있지만, [무료 계정](https://redis.com/try-free/?utm_source=redisio&utm_medium=referral&utm_campaign=2023-09-try_free&utm_content=cu-redis_cloud_users)을 만들어 Redis Cloud를 사용하는 것도 고려해 볼 수 있습니다.

직관적인 GUI와 고급 CLI를 갖춘 무료 개발자 보조 도구인 [Redis Insight](https://redis.io/docs/latest/operate/redisinsight/install/)를 다운로드하여 Redis Open Source와 함께 사용할 수도 있습니다.

전체 Redis Open Source 배포판이 아니라 원격 Redis 서버에 연결하기 위한 Redis CLI(`redis-cli`)만 필요하다면 [redis-cli 설치](https://redis.io/docs/latest/operate/oss_and_stack/install/install-stack/install-redis-cli/)를 참고하세요.

<hr/>
