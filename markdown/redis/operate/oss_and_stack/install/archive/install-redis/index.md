<!-- 원문: https://redis.io/docs/latest/operate/oss_and_stack/install/archive/install-redis/ | Redis  | 라이선스: CC BY-NC-SA 4.0 | 번역 상태: 완료 -->

# Redis 설치하기

Linux, macOS, Windows에 Redis를 설치합니다.

이 문서는 설치 안내서입니다. Redis 서버 프로세스를 설치하고, 실행하고, 실험해 보는 방법을 배웁니다.

아래에 나열된 모든 플랫폼에 Redis를 설치할 수 있지만, [무료 계정](https://redis.com/try-free?utm_source=redisio&utm_medium=referral&utm_campaign=2023-09-try_free&utm_content=cu-redis_cloud_users)을 만들어 Redis Cloud를 사용하는 것도 고려해 보세요. Redis와 함께 작동하는 무료 개발자 도구인 [Redis Insight](https://redis.io/docs/latest/operate/redisinsight/install/)를 내려받을 수도 있습니다.

## Redis Open Source 설치하기

Redis를 설치하는 방법은 운영 체제에 따라 다릅니다. 아래에서 요구 사항에 가장 잘 맞는 안내서를 참고하세요.

- [Linux에 Redis 설치하기](install-redis-on-linux.md)
- [macOS에 Redis 설치하기](install-redis-on-mac-os.md)
- [Windows에 Redis 설치하기](install-redis-on-windows.md)

자세한 설정 팁은 [Redis 관리](../../../management/admin.md)를 참고하세요.

## CLI로 연결할 수 있는지 테스트하기

Redis를 실행한 후 `redis-cli`를 사용하여 연결할 수 있습니다.

외부 프로그램은 TCP 소켓과 Redis 전용 프로토콜을 사용하여 Redis와 통신합니다. 이 프로토콜은 여러 프로그래밍 언어용 Redis 클라이언트 라이브러리에 구현되어 있습니다. 하지만 Redis를 더 간단하게 다뤄 볼 수 있도록 Redis는 Redis에 명령을 보내는 데 사용할 수 있는 명령줄 유틸리티를 제공합니다. 이 프로그램이 **redis-cli**입니다.

Redis가 제대로 작동하는지 확인하려면 먼저 redis-cli를 사용하여 **PING** 명령을 보냅니다.

```
$ redis-cli ping
PONG
```

**redis-cli** 뒤에 명령 이름과 인수를 붙여 실행하면 localhost의 포트 6379에서 실행 중인 Redis 인스턴스로 해당 명령을 보냅니다. `redis-cli`가 사용하는 호스트와 포트를 변경할 수 있습니다. `--help` 옵션을 사용하여 사용법을 확인해 보세요.

`redis-cli`를 실행하는 또 다른 흥미로운 방법은 인수 없이 실행하는 것입니다. 그러면 프로그램이 대화형 모드로 시작됩니다. 여러 명령을 입력하고 응답을 확인할 수 있습니다.

```
$ redis-cli
redis 127.0.0.1:6379> ping
PONG
```

## Redis 보안 설정하기

기본적으로 Redis는 **모든 인터페이스**에 바인딩되며 인증이 전혀 없습니다. 외부 인터넷과, 일반적으로 공격자로부터 분리된 매우 통제된 환경에서 Redis를 사용한다면 괜찮습니다. 하지만 보안이 강화되지 않은 Redis가 인터넷에 노출되면 큰 보안 문제가 됩니다. 환경이 제대로 보호되는지 100% 확신할 수 없다면 Redis를 더 안전하게 만들기 위해 다음 단계를 확인하세요.

1. Redis가 연결을 수신하는 데 사용하는 포트(기본값 6379, Redis를 클러스터 모드로 실행하면 추가로 16379, Sentinel은 26379)가 방화벽으로 보호되어 외부에서 Redis에 접속할 수 없도록 하세요.
2. 사용하는 네트워크 인터페이스에서만 Redis가 수신하도록 보장하기 위해 `bind` 지시어가 설정된 구성 파일을 사용하세요. 예를 들어 같은 컴퓨터에서 로컬로 Redis에 접근한다면 루프백 인터페이스(127.0.0.1)만 사용합니다.
3. `requirepass` 옵션을 사용하여 클라이언트가 [`AUTH`](https://redis.io/docs/latest/commands/auth/) 명령으로 인증하도록 요구하는 추가 보안 계층을 더하세요.
4. 환경에 암호화가 필요하면 [spiped](http://www.tarsnap.com/spiped.html)나 다른 SSL 터널링 소프트웨어를 사용하여 Redis 서버와 Redis 클라이언트 간의 트래픽을 암호화하세요.

아무런 보안 없이 인터넷에 노출된 Redis 인스턴스는 [악용하기가 매우 쉽습니다](http://antirez.com/news/96). 따라서 위 내용을 이해하고 **최소한** 방화벽 계층을 적용하세요. 방화벽을 설치한 후 외부 호스트에서 `redis-cli`로 연결을 시도하여 인스턴스에 접속할 수 없는지 확인하세요.

## 애플리케이션에서 Redis 사용하기

물론 명령줄 인터페이스에서 Redis를 사용하는 것만으로는 충분하지 않습니다. 목표는 애플리케이션에서 사용하는 것이기 때문입니다. 그러려면 프로그래밍 언어에 맞는 Redis 클라이언트 라이브러리를 내려받아 설치해야 합니다.

[여러 언어에서 지원되는 클라이언트의 전체 목록은 이 페이지에](../../../../../develop/clients/index.md) 있습니다.

## Redis 지속성

[이 페이지에서 Redis 지속성의 작동 방식](../../../management/persistence.md)을 배울 수 있습니다. 기본 구성으로 Redis를 시작하면 Redis가 가끔씩만 자발적으로 데이터셋을 저장한다는 점을 이해하는 것이 중요합니다. 예를 들어 데이터에 100개 이상의 변경이 있으면 최소 5분 후에 저장합니다. 데이터베이스를 지속시키고 다시 시작한 후 다시 로드하려면 데이터셋 스냅숏을 강제로 만들고 싶을 때마다 **SAVE** 명령을 수동으로 호출하세요. 또는 **SHUTDOWN** 명령을 사용하여 종료하기 전에 데이터를 디스크에 저장할 수 있습니다.

```
$ redis-cli shutdown
```

이렇게 하면 Redis가 종료하기 전에 데이터를 디스크에 저장합니다. Redis 지속성의 작동 방식을 더 잘 이해하려면 [지속성 페이지](../../../management/persistence.md)를 읽는 것을 강력히 권장합니다.

## Redis 제대로 설치하기 {#install-redis-properly}

명령줄에서 Redis를 실행하는 것은 간단히 다뤄 보거나 개발할 때는 괜찮습니다. 하지만 언젠가는 실제 서버에서 실행할 실제 애플리케이션이 생길 것입니다. 이런 용도에는 두 가지 선택지가 있습니다.

- screen을 사용하여 Redis를 실행합니다.
- 다시 시작한 후 모든 것이 제대로 다시 시작되도록 init 스크립트를 사용하여 Linux 서버에 Redis를 제대로 설치합니다.

init 스크립트를 사용한 제대로 된 설치를 강력히 권장합니다.

!!! note "참고"

    지원되는 Linux 배포판에서 사용할 수 있는 패키지에는 이미 `/etc/init`에서 Redis 서버를 시작하는 기능이 포함되어 있습니다.

!!! note "참고"

    이 절의 나머지 부분은 [소스 코드로 Redis를 설치](install-redis-from-source.md)했다고 가정합니다.

다음 지침을 사용하면 Redis 소스 코드와 함께 제공되는 init 스크립트 `/path/to/redis-stable/utils/redis_init_script`로 제대로 설치할 수 있습니다.

Redis 소스를 빌드한 후 아직 `make install`을 실행하지 않았다면 계속하기 전에 실행해야 합니다. 기본적으로 `make install`은 `redis-server` 바이너리와 `redis-cli` 바이너리를 `/usr/local/bin`에 복사합니다.

- Redis 구성 파일과 데이터를 저장할 디렉터리를 만듭니다.

    ```
    sudo mkdir /etc/redis
    sudo mkdir /var/redis
    ```

- Redis 배포판의 **utils** 디렉터리에 있는 init 스크립트를 `/etc/init.d`에 복사합니다. 이 Redis 인스턴스를 실행하는 포트의 이름으로 부르는 것을 권장합니다. 결과 파일에 `0755` 권한이 있는지 확인하세요.

    ```
    sudo cp utils/redis_init_script /etc/init.d/redis_6379
    ```

- init 스크립트를 편집합니다.

    ```
    sudo vi /etc/init.d/redis_6379
    ```

**REDISPORT** 변수를 사용하는 포트로 설정하세요. pid 파일 경로와 구성 파일 이름은 모두 포트 번호에 따라 달라집니다.

- Redis 배포판의 루트 디렉터리에 있는 템플릿 구성 파일을 포트 번호를 이름으로 사용하여 `/etc/redis/`에 복사합니다. 예를 들면 다음과 같습니다.

    ```
    sudo cp redis.conf /etc/redis/6379.conf
    ```

- `/var/redis` 안에 이 Redis 인스턴스의 데이터 디렉터리이자 작업 디렉터리로 사용할 디렉터리를 만듭니다.

    ```
    sudo mkdir /var/redis/6379
    ```

- 구성 파일을 편집하여 다음과 같이 변경합니다.

    - **daemonize**를 yes로 설정합니다(기본값은 no).
    - **pidfile**을 `/var/run/redis_6379.pid`로 설정하고 필요에 따라 포트를 수정합니다.
    - 그에 맞게 **port**를 변경합니다. 이 예에서는 기본 포트가 이미 `6379`이므로 필요하지 않습니다.
    - 원하는 **loglevel**을 설정합니다.
    - **logfile**을 `/var/log/redis_6379.log`로 설정합니다.
    - **dir**을 `/var/redis/6379`로 설정합니다(매우 중요한 단계입니다!).

- 마지막으로 다음 명령을 사용하여 새 Redis init 스크립트를 모든 기본 런레벨에 추가합니다.

    ```
    sudo update-rc.d redis_6379 defaults
    ```

완료되었습니다! 이제 다음과 같이 인스턴스를 실행해 볼 수 있습니다.

```
sudo /etc/init.d/redis_6379 start
```

모든 것이 예상대로 작동하는지 확인합니다.

1. `redis-cli` 세션에서 [`PING`](https://redis.io/docs/latest/commands/ping/) 명령을 사용하여 인스턴스에 핑을 보내 봅니다.
2. `redis-cli save`로 테스트 저장을 하고 덤프 파일이 `/var/redis/6379/dump.rdb`에 올바르게 저장되었는지 확인합니다.
3. Redis 인스턴스가 `/var/log/redis_6379.log` 파일에 로그를 남기는지 확인합니다.
4. 문제없이 시도해 볼 수 있는 새 컴퓨터라면 재부팅한 후에도 모든 것이 여전히 작동하는지 확인합니다.

!!! note "참고"

    위의 지침에는 변경할 수 있는 모든 Redis 구성 매개변수가 포함되어 있지 않습니다. 예를 들어 RDB 지속성 대신 AOF 지속성을 사용하거나 복제를 설정하는 것 등입니다. 자세한 내용은 [이 사이트의 구성 문서](../../../management/config.md)에서 확인할 수 있습니다.

<hr>
