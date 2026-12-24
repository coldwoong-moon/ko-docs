<!-- 원문: https://redis.io/docs/latest/develop/tools/cli/ | Redis  | 라이선스: CC BY-NC-SA 4.0 | 번역 상태: 완료 -->

# Redis CLI

Redis 명령줄 인터페이스인 redis-cli 개요

대화형 모드에서 `redis-cli`는 익숙한 입력 환경을 제공하는 기본적인 줄 편집 기능을 갖추고 있습니다.

특수 모드로 프로그램을 실행하려면 다음을 포함한 여러 옵션을 사용할 수 있습니다.

- 복제본을 시뮬레이션하고 프라이머리에서 받는 복제 스트림을 출력합니다.
- Redis 서버의 지연 시간을 확인하고 통계를 표시합니다.
- 지연 시간 샘플과 빈도의 ASCII 아트 스펙트로그램을 요청합니다.

이 주제에서는 가장 간단한 것부터 시작하여 고급 기능에 이르기까지 `redis-cli`의 다양한 측면을 다룹니다.

## `redis-cli` 설치하기

`redis-cli`를 설치하거나 사용하는 데는 여러 옵션이 있습니다. 가장 쉬운 방법은 Linux나 macOS용 독립 실행형 `redis-cli` 바이너리를 설치하는 것입니다. 자세한 내용은 [redis-cli 설치](https://redis.io/docs/latest/operate/oss_and_stack/install/install-stack/install-redis-cli/) 페이지를 참고하세요.

다른 방법은 다음과 같습니다.

- [Redis Open Source를 설치합니다](../../operate/oss_and_stack/install/install-stack/index.md). `redis-cli` 유틸리티는 각 설치 방법의 일부로 설치됩니다.
- [소스에서 Redis를 빌드합니다](https://redis.io/docs/latest/operate/oss_and_stack/install/build-stack/). 모든 것을 빌드하는 대신 다음 명령만 실행할 수도 있습니다.

    `$ make redis-cli`.

    `redis-cli` 유틸리티는 `/path/to/redis-source/src` 디렉터리에 `/path/to/redis-source/src/redis-cli`로 빌드됩니다.

Redis를 설치하지 않으려면 Docker에서 `redis-cli`를 실행할 수도 있습니다. 지침은 [Docker를 사용하여 `redis-cli` 실행하기](../../operate/oss_and_stack/install/install-stack/docker.md#connect-with-redis-cli) 페이지를 참고하세요.

## 명령줄 사용법

Redis 명령을 실행하고 터미널에 표준 출력을 반환하려면, 실행할 명령을 `redis-cli`의 별도 인수로 포함하세요.

```
$ redis-cli INCR mycounter
(integer) 7
```

명령의 응답은 "7"입니다. Redis 응답에는 타입(문자열, 배열, 정수, nil, 오류 등)이 있으므로 괄호 사이에 응답의 타입이 표시됩니다. `redis-cli`의 출력을 다른 명령의 입력으로 사용하거나 파일로 리디렉션해야 할 때는 이 추가 정보가 적합하지 않을 수 있습니다.

`redis-cli`는 표준 출력이 tty, 즉 터미널임을 감지했을 때만 사람이 읽기 쉽도록 추가 정보를 표시합니다. 다른 모든 출력의 경우 다음 예제와 같이 *원시 출력 모드(raw output mode)*를 자동으로 활성화합니다.

```
$ redis-cli INCR mycounter > /tmp/output.txt
$ cat /tmp/output.txt
8
```

`redis-cli`가 출력이 더 이상 터미널에 쓰이지 않음을 감지하므로 `(integer)`가 출력에서 생략된다는 점에 유의하세요. `--raw` 옵션을 사용하면 터미널에서도 원시 출력을 강제할 수 있습니다.

```
$ redis-cli --raw INCR mycounter
9
```

파일에 쓰거나 다른 명령으로 파이프할 때 `--no-raw`를 사용하면 사람이 읽을 수 있는 출력을 강제할 수 있습니다.

전체 명령줄 사용법은 [아래](#usage)를 참고하세요.

## 문자열 따옴표 처리와 이스케이프

`redis-cli`가 명령을 구문 분석할 때 공백 문자는 자동으로 인수를 구분합니다.
대화형 모드에서 줄바꿈은 구문 분석과 실행을 위해 명령을 보냅니다.
공백이나 출력할 수 없는 문자가 포함된 문자열 값을 입력하려면 따옴표로 묶고 이스케이프한 문자열을 사용할 수 있습니다.

따옴표로 묶은 문자열 값은 큰따옴표(`"`)나 작은따옴표(`'`)로 둘러쌉니다.
이스케이프 시퀀스는 문자 및 문자열 리터럴에 출력할 수 없는 문자를 넣는 데 사용됩니다.

이스케이프 시퀀스는 백슬래시(`\`) 기호와 그 뒤의 이스케이프 시퀀스 문자 중 하나로 구성됩니다.

큰따옴표로 묶은 문자열은 다음 이스케이프 시퀀스를 지원합니다.

- `\"` - 큰따옴표
- `\n` - 줄바꿈
- `\r` - 캐리지 리턴
- `\t` - 가로 탭
- `\b` - 백스페이스
- `\a` - 경고음
- `\\` - 백슬래시
- `\xhh` - 16진수(*hh*)로 나타낸 모든 ASCII 문자

작은따옴표는 문자열을 리터럴로 간주하며 다음 이스케이프 시퀀스만 허용합니다.

- `\'` - 작은따옴표
- `\\` - 백슬래시

예를 들어 `Hello World`를 두 줄로 반환하려면 다음과 같이 합니다.

```
127.0.0.1:6379> SET mykey "Hello\nWorld"
OK
127.0.0.1:6379> GET mykey
Hello
World
```

예를 들어 비밀번호에서처럼 작은따옴표나 큰따옴표가 포함된 문자열을 입력할 때는 다음과 같이 문자열을 이스케이프하세요.

```
127.0.0.1:6379> AUTH some_admin_user ">^8T>6Na{u|jp>+v\"55\@_;OU(OR]7mbAYGqsfyu48(j'%hQH7;v*f1H${*gD(Se'"
```

## 호스트, 포트, 비밀번호, 데이터베이스

기본적으로 `redis-cli`는 주소 127.0.0.1과 포트 6379로 서버에 연결합니다.
여러 명령줄 옵션을 사용하여 포트를 변경할 수 있습니다. 다른 호스트 이름이나 IP 주소를 지정하려면 `-h` 옵션을 사용하세요. 다른 포트를 설정하려면 `-p`를 사용하세요.

```
$ redis-cli -h redis15.localnet.org -p 6390 PING
PONG
```

인스턴스가 비밀번호로 보호되어 있으면 `-a <password>` 옵션이 인증을 수행하므로 [`AUTH`](https://redis.io/docs/latest/commands/auth/) 명령을 명시적으로 사용할 필요가 없습니다.

```
$ redis-cli -a myUnguessablePazzzzzword123 PING
PONG
```

**참고:** 보안상의 이유로 `REDISCLI_AUTH` 환경 변수를 통해 `redis-cli`에 비밀번호를 자동으로 제공하세요.

마지막으로 `-n <dbnum>` 옵션을 사용하면 기본 번호인 0이 아닌 데이터베이스 번호에서 작동하는 명령을 보낼 수 있습니다.

```
$ redis-cli FLUSHALL
OK
$ redis-cli -n 1 INCR a
(integer) 1
$ redis-cli -n 1 INCR a
(integer) 2
$ redis-cli -n 2 INCR a
(integer) 1
```

`-u <uri>` 옵션과 URI 패턴 `redis://user:password@host:port/dbnum`을 사용하여 이 정보의 일부 또는 전부를 제공할 수도 있습니다.

```
$ redis-cli -u redis://LJenkins:p%40ssw0rd@redis-16379.hosted.com:16379/0 PING
PONG
```

**참고:**
사용자, 비밀번호, dbnum은 선택 사항입니다.
사용자 이름 없이 인증하려면 사용자 이름 `default`를 사용하세요.
TLS의 경우 스킴 `rediss`를 사용하세요.

`-4` 또는 `-6` 인수를 사용하여 DNS 조회에 대해 각각 IPv4 또는 IPv6에 대한 선호를 설정할 수 있습니다.

## SSL/TLS

기본적으로 `redis-cli`는 일반 TCP 연결을 사용하여 Redis에 연결합니다.
`--tls` 옵션을 사용하여 SSL/TLS를 활성화할 수 있으며, `--cacert` 또는 `--cacertdir`을 함께 사용하여 신뢰할 수 있는 루트 인증서 번들이나 디렉터리를 구성할 수 있습니다.

대상 서버에 클라이언트 측 인증서를 사용한 인증이 필요하면 `--cert`와 `--key`를 사용하여 인증서와 해당하는 개인 키를 지정할 수 있습니다.

## 다른 프로그램에서 입력 받기

표준 입력을 통해 다른 명령에서 입력을 받기 위해 `redis-cli`를 사용하는 방법은 두 가지입니다. 하나는 *stdin*에서 받은 대상 페이로드를 마지막 인수로 사용하는 것입니다. 예를 들어 Redis 키 `net_services`를 로컬 파일 시스템의 `/etc/services` 파일 내용으로 설정하려면 `-x` 옵션을 사용하세요.

```
$ redis-cli -x SET net_services < /etc/services
OK
$ redis-cli GETRANGE net_services 0 50
"#\n# Network services, Internet style\n#\n# Note that "
```

위 세션의 첫 번째 줄에서는 `-x` 옵션으로 `redis-cli`를 실행하고, `SET net_services` 명령 구문을 충족하는 값으로 파일을 CLI의 표준 입력에 리디렉션했습니다. 이는 스크립팅에 유용합니다.

다른 접근 방식은 텍스트 파일에 작성된 일련의 명령을 `redis-cli`에 제공하는 것입니다.

```
$ cat /tmp/commands.txt
SET item:3374 100
INCR item:3374
APPEND item:3374 xxx
GET item:3374
$ cat /tmp/commands.txt | redis-cli
OK
(integer) 101
(integer) 6
"101xxx"
```

`commands.txt`의 모든 명령은 사용자가 대화형 모드에서 입력한 것처럼 `redis-cli`가 연속으로 실행합니다. 필요한 경우 파일 안에서 문자열을 따옴표로 묶을 수 있으므로, 공백, 줄바꿈, 기타 특수 문자가 있는 단일 인수를 사용할 수 있습니다.

```
$ cat /tmp/commands.txt
SET arg_example "This is a single argument"
STRLEN arg_example
$ cat /tmp/commands.txt | redis-cli
OK
(integer) 25
```

## 같은 명령을 계속 실행하기

사용자가 선택한 간격으로 실행 사이에 일시 중지하면서 단일 명령을 지정된 횟수만큼 실행할 수 있습니다. 이는 여러 상황에서 유용합니다. 예를 들어 일부 키 내용이나 [`INFO`](https://redis.io/docs/latest/commands/info/) 필드 출력을 계속 모니터링하려고 할 때, 또는 5초마다 새로운 항목을 리스트에 푸시하는 것과 같은 반복적인 쓰기 이벤트를 시뮬레이션하려고 할 때입니다.

이 기능은 `-r <count>`와 `-i <delay>`라는 두 옵션으로 제어합니다.
`-r` 옵션은 명령을 실행할 횟수를 나타내고, `-i`는 서로 다른 명령 호출 사이의 지연을 초 단위로 설정합니다(100밀리초를 나타내는 0.1 같은 값을 지정할 수도 있습니다).

기본적으로 간격(또는 지연)은 0으로 설정되므로 명령은 가능한 한 빨리 실행됩니다.

```
$ redis-cli -r 5 INCR counter_value
(integer) 1
(integer) 2
(integer) 3
(integer) 4
(integer) 5
```

같은 명령을 무한히 실행하려면 횟수 값으로 `-1`을 사용하세요.
시간에 따른 RSS 메모리 크기를 모니터링하려면 다음 명령을 사용할 수 있습니다.

```
$ redis-cli -r -1 -i 1 INFO | grep rss_human
used_memory_rss_human:2.71M
used_memory_rss_human:2.73M
used_memory_rss_human:2.73M
used_memory_rss_human:2.73M
... a new line will be printed each second ...
```

## `redis-cli`를 사용한 데이터 대량 삽입

`redis-cli`를 사용한 대량 삽입은 그 자체로 다룰 가치가 있는 주제이므로 별도의 페이지에서 다룹니다. [대량 삽입 가이드](https://redis.io/docs/latest/develop/clients/patterns/bulk-loading/)를 참고하세요.

## CSV 출력

`redis-cli`에는 Redis에서 외부 프로그램으로 데이터를 내보내기 위한 CSV(Comma Separated Values) 출력 기능이 있습니다.

```
$ redis-cli LPUSH mylist a b c d
(integer) 4
$ redis-cli --csv LRANGE mylist 0 -1
"d","c","b","a"
```

`--csv` 플래그는 단일 명령에서만 동작하며, DB 전체를 내보내는 데는 동작하지 않는다는 점에 유의하세요.

## Lua 스크립트 실행하기

`redis-cli`는 Redis 3.2부터 사용할 수 있는 Lua 스크립팅의 디버깅 기능을 폭넓게 지원합니다. 이 기능에 대해서는 [Redis Lua 디버거 문서](../programmability/lua-debugging.md)를 참고하세요.

디버거를 사용하지 않더라도 `redis-cli`를 사용하여 파일을 인수로 지정해 스크립트를 실행할 수 있습니다.

```
$ cat /tmp/script.lua
return redis.call('SET',KEYS[1],ARGV[1])
$ redis-cli --eval /tmp/script.lua location:hastings:temp , 23
OK
```

Redis [`EVAL`](https://redis.io/docs/latest/commands/eval/) 명령은 스크립트가 사용하는 키 목록과 키가 아닌 다른 인수를 서로 다른 배열로 받습니다. [`EVAL`](https://redis.io/docs/latest/commands/eval/)을 호출할 때는 키의 수를 숫자로 제공합니다.

위의 `--eval` 옵션으로 `redis-cli`를 호출할 때는 키의 수를 명시적으로 지정할 필요가 없습니다. 대신 쉼표로 키와 인수를 구분하는 관례를 사용합니다. 이것이 위 호출에서 인수로 `location:hastings:temp , 23`을 볼 수 있는 이유입니다.

따라서 `location:hastings:temp`는 [`KEYS`](https://redis.io/docs/latest/commands/keys/) 배열을 채우고, `23`은 `ARGV` 배열을 채웁니다.

`--eval` 옵션은 간단한 스크립트를 작성할 때 유용합니다. 더 복잡한 작업에는 Lua 디버거를 권장합니다. 디버거도 외부 파일의 스크립트를 실행할 수 있으므로 두 접근 방식을 섞어 사용할 수 있습니다.

## 대화형 모드

지금까지 Redis CLI를 명령줄 프로그램으로 사용하는 방법을 살펴보았습니다.
이는 스크립트와 특정 유형의 테스트에 유용하지만, 대부분의 사람들은 `redis-cli`에서 대부분의 시간을 대화형 모드를 사용하며 보냅니다.

대화형 모드에서 사용자는 프롬프트에 Redis 명령을 입력합니다. 명령은 서버로 전송되어 처리되고, 응답은 다시 구문 분석되어 읽기 쉬운 더 간단한 형태로 렌더링됩니다.

대화형 모드로 `redis-cli`를 실행하는 데는 특별한 것이 필요하지 않습니다. 인수 없이 실행하기만 하면 됩니다.

```
$ redis-cli
127.0.0.1:6379> PING
PONG
```

문자열 `127.0.0.1:6379>`는 프롬프트입니다. 연결된 Redis 서버 인스턴스의 호스트 이름과 포트를 표시합니다.

연결된 서버가 변경되거나 데이터베이스 번호 0이 아닌 다른 데이터베이스에서 작업하면 프롬프트가 업데이트됩니다.

```
127.0.0.1:6379> SELECT 2
OK
127.0.0.1:6379[2]> DBSIZE
(integer) 1
127.0.0.1:6379[2]> SELECT 0
OK
127.0.0.1:6379> DBSIZE
(integer) 503
```

### 연결과 재연결 처리하기

대화형 모드에서 `CONNECT` 명령을 사용하면 연결하려는 *호스트 이름*과 *포트*를 지정하여 다른 인스턴스에 연결할 수 있습니다.

```
127.0.0.1:6379> CONNECT metal 6379
metal:6379> PING
PONG
```

보시다시피 다른 서버 인스턴스에 연결하면 프롬프트도 그에 맞게 변경됩니다.
접근할 수 없는 인스턴스에 연결을 시도하면 `redis-cli`는 연결 끊김 모드로 전환되고 새로운 명령을 입력할 때마다 다시 연결을 시도합니다.

```
127.0.0.1:6379> CONNECT 127.0.0.1 9999
Could not connect to Redis at 127.0.0.1:9999: Connection refused
not connected> PING
Could not connect to Redis at 127.0.0.1:9999: Connection refused
not connected> PING
Could not connect to Redis at 127.0.0.1:9999: Connection refused
```

일반적으로 연결 끊김이 감지되면 `redis-cli`는 항상 투명하게 다시 연결을 시도합니다. 시도가 실패하면 오류를 표시하고 연결 끊김 상태로 들어갑니다. 다음은 연결 끊김과 재연결의 예입니다.

```
127.0.0.1:6379> INFO SERVER
Could not connect to Redis at 127.0.0.1:6379: Connection refused
not connected> PING
PONG
127.0.0.1:6379> 
(now we are connected again)
```

재연결이 수행되면 `redis-cli`는 마지막으로 선택한 데이터베이스 번호를 자동으로 다시 선택합니다. 하지만 MULTI/EXEC 트랜잭션 안에 있는 것과 같은 연결에 대한 다른 모든 상태는 손실됩니다.

```
$ redis-cli
127.0.0.1:6379> MULTI
OK
127.0.0.1:6379> PING
QUEUED

( here the server is manually restarted )

127.0.0.1:6379> EXEC
(error) ERR EXEC without MULTI
```

테스트를 위해 대화형 모드에서 `redis-cli`를 사용할 때는 보통 문제가 되지 않지만, 이 제한 사항은 알고 있어야 합니다.

`-t <timeout>` 옵션을 사용하여 서버 타임아웃을 초 단위로 지정하세요.

### 편집, 기록, 자동 완성, 힌트

`redis-cli`는 [linenoise 줄 편집 라이브러리](http://github.com/antirez/linenoise)를 사용하므로 `libreadline`이나 다른 선택적 라이브러리에 의존하지 않고 항상 줄 편집 기능을 갖추고 있습니다.

화살표 키(위쪽과 아래쪽)를 눌러 명령 실행 기록에 접근하면 명령을 다시 입력하지 않아도 됩니다.
기록은 `HOME` 환경 변수로 지정된 사용자 홈 디렉터리 안의 `.rediscli_history`라는 파일에 CLI를 재시작해도 보존됩니다. `REDISCLI_HISTFILE` 환경 변수를 설정하여 다른 기록 파일 이름을 사용하거나, `/dev/null`로 설정하여 비활성화할 수 있습니다.

`redis-cli` 클라이언트는 다음 예제와 같이 TAB 키를 눌러 명령 이름 자동 완성을 수행할 수도 있습니다.

```
127.0.0.1:6379> Z<TAB>
127.0.0.1:6379> ZADD<TAB>
127.0.0.1:6379> ZCARD<TAB>
```

프롬프트에 Redis 명령 이름을 입력하면 `redis-cli`가 구문 힌트를 표시합니다. 명령 기록과 마찬가지로 이 동작은 `redis-cli` 기본 설정을 통해 켜고 끌 수 있습니다.

터미널의 `CTRL-R`과 같은 역방향 기록 검색이 지원됩니다.

Redis 8.8부터 `redis-cli`는 단어 단위 이동(`Alt/Option + ←/→`, `Ctrl + ←/→`)을 지원하므로 긴 명령을 훨씬 더 효율적으로 편집할 수 있습니다.

### 기본 설정

`redis-cli` 동작을 사용자 지정하는 방법은 두 가지입니다. CLI는 시작할 때 홈 디렉터리의 `.redisclirc` 파일을 로드합니다. `REDISCLI_RCFILE` 환경 변수를 다른 경로로 설정하여 파일의 기본 위치를 재정의할 수 있습니다. CLI 세션 중에도 기본 설정을 지정할 수 있으며, 이 경우 세션 동안만 유지됩니다.

기본 설정을 지정하려면 특수한 `:set` 명령을 사용하세요. CLI에 명령을 입력하거나 `.redisclirc` 파일에 추가하여 다음 기본 설정을 지정할 수 있습니다.

- `:set hints` - 구문 힌트를 활성화합니다
- `:set nohints` - 구문 힌트를 비활성화합니다

### 같은 명령을 N번 실행하기

대화형 모드에서 명령 이름 앞에 숫자를 붙이면 같은 명령을 여러 번 실행할 수 있습니다.

```
127.0.0.1:6379> 5 INCR mycounter
(integer) 1
(integer) 2
(integer) 3
(integer) 4
(integer) 5
```

### Redis 명령의 온라인 도움말 표시하기

`redis-cli`는 `HELP` 명령을 사용하여 대부분의 Redis [명령](https://redis.io/docs/latest/commands/)에 대한 온라인 도움말을 제공합니다. 이 명령은 두 가지 형태로 사용할 수 있습니다.

- `HELP @<category>`는 주어진 범주에 대한 모든 명령을 표시합니다. 범주는 다음과 같습니다.

    - `@generic`
    - `@string`
    - `@list`
    - `@set`
    - `@sorted_set`
    - `@hash`
    - `@pubsub`
    - `@transactions`
    - `@connection`
    - `@server`
    - `@scripting`
    - `@hyperloglog`
    - `@cluster`
    - `@geo`
    - `@stream`

- `HELP <commandname>`은 인수로 지정한 명령에 대한 구체적인 도움말을 표시합니다.

예를 들어 [`PFADD`](https://redis.io/docs/latest/commands/pfadd/) 명령의 도움말을 표시하려면 다음을 사용하세요.

```
127.0.0.1:6379> HELP PFADD

PFADD key element [element ...]
summary: Adds the specified elements to the specified HyperLogLog.
since: 2.8.9
```

`HELP`도 TAB 자동 완성을 지원한다는 점에 유의하세요.

### 터미널 화면 지우기

대화형 모드에서 `CLEAR` 명령을 사용하면 터미널 화면이 지워집니다.

## 특수 작업 모드

지금까지 `redis-cli`의 두 가지 주요 모드를 살펴보았습니다.

- Redis 명령의 명령줄 실행.
- 대화형 "REPL" 사용.

CLI는 다음 섹션에서 설명하는 Redis와 관련된 다른 보조 작업도 수행합니다.

- Redis 서버에 대한 연속적인 통계를 표시하는 모니터링 도구.
- 매우 큰 키를 찾기 위한 Redis 데이터베이스 스캔.
- 패턴 매칭을 사용하는 키 공간 스캐너.
- 채널을 구독하는 [Pub/Sub](../pubsub/index.md) 클라이언트로 동작.
- Redis 인스턴스에서 실행되는 명령 모니터링.
- 여러 방법으로 Redis 서버의 [지연 시간](../../operate/oss_and_stack/management/optimization/latency.md) 확인.
- 로컬 컴퓨터의 스케줄러 지연 시간 확인.
- 원격 Redis 서버에서 로컬로 RDB 백업 전송.
- 복제본이 무엇을 받는지 보여 주기 위해 Redis 복제본으로 동작.
- 키 적중에 대한 통계를 표시하기 위한 [LRU](../reference/eviction/index.md) 워크로드 시뮬레이션.
- Lua 디버거용 클라이언트.

### 연속 통계 모드

연속 통계 모드는 Redis 인스턴스를 실시간으로 모니터링하는 `redis-cli`의 덜 알려졌지만 매우 유용한 기능 중 하나일 것입니다. 이 모드를 활성화하려면 `--stat` 옵션을 사용합니다.
출력을 보면 이 모드에서 CLI의 동작을 분명히 알 수 있습니다.

```
$ redis-cli --stat
------- data ------ --------------------- load -------------------- - child -
keys       mem      clients blocked requests            connections
506        1015.00K 1       0       24 (+0)             7
506        1015.00K 1       0       25 (+1)             7
506        3.40M    51      0       60461 (+60436)      57
506        3.40M    51      0       146425 (+85964)     107
507        3.40M    51      0       233844 (+87419)     157
507        3.40M    51      0       321715 (+87871)     207
508        3.40M    51      0       408642 (+86927)     257
508        3.40M    51      0       497038 (+88396)     257
```

이 모드에서는 매초 유용한 정보와 이전 데이터 포인트 간 요청 값의 차이가 담긴 새로운 줄이 출력됩니다. 이 보조 `redis-cli` 도구를 사용하면 메모리 사용량, 클라이언트 연결 수, 연결된 Redis 데이터베이스에 대한 기타 다양한 통계를 쉽게 파악할 수 있습니다.

이 경우 `-i <interval>` 옵션은 새로운 줄을 내보내는 빈도를 변경하는 수정자로 동작합니다. 기본값은 1초입니다.

## 큰 키와 메모리 사용량 스캔하기

### 큰 키

이 특수 모드에서 `redis-cli`는 키 공간 분석기로 동작합니다. 데이터 집합에서 큰 키를 스캔할 뿐만 아니라 데이터 집합을 구성하는 데이터 타입에 대한 정보도 제공합니다. 이 모드는 `--bigkeys` 옵션으로 활성화하며 상세한 출력을 생성합니다.

```
$ redis-cli --bigkeys

# Scanning the entire keyspace to find biggest keys as well as
# average sizes per key type.  You can use -i 0.1 to sleep 0.1 sec
# per 100 SCAN commands (not usually needed).

100.00% ||||||||||||||||||||||||||||||||||||||||||||||||||||||||||||
Keys sampled: 55

-------- summary -------

Total key length in bytes is 495 (avg len 9.00)

Biggest   list found "bikes:finished" has 1 items
Biggest string found "all_bikes" has 36 bytes
Biggest   hash found "bike:1:stats" has 3 fields
Biggest stream found "race:france" has 4 entries
Biggest    set found "bikes:racing:france" has 3 members
Biggest   zset found "racer_scores" has 8 members

1 lists with 1 items (01.82% of keys, avg size 1.00)
16 strings with 149 bytes (29.09% of keys, avg size 9.31)
1 MBbloomCFs with 0 ? (01.82% of keys, avg size 0.00)
1 hashs with 3 fields (01.82% of keys, avg size 3.00)
3 streams with 8 entries (05.45% of keys, avg size 2.67)
2 TDIS-TYPEs with 0 ? (03.64% of keys, avg size 0.00)
1 TopK-TYPEs with 0 ? (01.82% of keys, avg size 0.00)
2 sets with 5 members (03.64% of keys, avg size 2.50)
1 CMSk-TYPEs with 0 ? (01.82% of keys, avg size 0.00)
2 zsets with 11 members (03.64% of keys, avg size 5.50)
25 ReJSON-RLs with 0 ? (45.45% of keys, avg size 0.00)
```

출력의 첫 번째 부분에서는 이전에 발견한 (같은 타입의) 더 큰 키보다 큰 새로운 키가 각각 보고됩니다. 요약 섹션은 Redis 인스턴스 안의 데이터에 대한 일반적인 통계를 제공합니다.

이 프로그램은 [`SCAN`](https://redis.io/docs/latest/commands/scan/) 명령을 사용하므로 작업에 영향을 주지 않고 사용량이 많은 서버에서 실행할 수 있습니다. 하지만 `-i` 옵션을 사용하면 각 [`SCAN`](https://redis.io/docs/latest/commands/scan/) 명령마다 지정된 몇 분의 1초만큼 스캔 과정을 조절할 수 있습니다.

예를 들어 `-i 0.01`은 프로그램 실행을 상당히 느리게 하지만, 서버의 부하도 무시할 수 있는 수준으로 줄여 줍니다.

요약에서는 각 타입에 대해 발견된 가장 큰 키도 더 깔끔한 형태로 보고한다는 점에 유의하세요. 초기 출력은 매우 큰 데이터 집합에 대해 실행하는 경우 흥미로운 정보를 가능한 한 빨리 제공하기 위한 것일 뿐입니다.

이제 `--bigkeys` 옵션은 클러스터 복제본에서도 동작합니다.

### 메모리 사용량

`--bigkeys` 옵션과 마찬가지로 `--memkeys`를 사용하면 전체 키스페이스를 스캔하여 가장 큰 키와 키 타입별 평균 크기를 찾을 수 있습니다.

```
$ redis-cli --memkeys

# Scanning the entire keyspace to find biggest keys as well as
# average sizes per key type.  You can use -i 0.1 to sleep 0.1 sec
# per 100 SCAN commands (not usually needed).

100.00% ||||||||||||||||||||||||||||||||||||||||||||||||||||||||||||
Keys sampled: 55

-------- summary -------

Total key length in bytes is 495 (avg len 9.00)

Biggest   list found "bikes:finished" has 104 bytes
Biggest string found "all_bikes" has 120 bytes
Biggest MBbloomCF found "bikes:models" has 1048680 bytes
Biggest   hash found "bike:1:stats" has 104 bytes
Biggest stream found "race:italy" has 7172 bytes
Biggest TDIS-TYPE found "bikes:sales" has 9832 bytes
Biggest TopK-TYPE found "bikes:keywords" has 114256 bytes
Biggest    set found "bikes:racing:france" has 120 bytes
Biggest CMSk-TYPE found "bikes:profit" has 144056 bytes
Biggest   zset found "racer_scores" has 168 bytes
Biggest ReJSON-RL found "bikes:inventory" has 4865 bytes

1 lists with 104 bytes (01.82% of keys, avg size 104.00)
16 strings with 1360 bytes (29.09% of keys, avg size 85.00)
1 MBbloomCFs with 1048680 bytes (01.82% of keys, avg size 1048680.00)
1 hashs with 104 bytes (01.82% of keys, avg size 104.00)
3 streams with 16960 bytes (05.45% of keys, avg size 5653.33)
2 TDIS-TYPEs with 19648 bytes (03.64% of keys, avg size 9824.00)
1 TopK-TYPEs with 114256 bytes (01.82% of keys, avg size 114256.00)
2 sets with 208 bytes (03.64% of keys, avg size 104.00)
1 CMSk-TYPEs with 144056 bytes (01.82% of keys, avg size 144056.00)
2 zsets with 304 bytes (03.64% of keys, avg size 152.00)
25 ReJSON-RLs with 15748 bytes (45.45% of keys, avg size 629.92)
```

이제 `--memkeys` 옵션은 클러스터 복제본에서도 동작합니다.

### `--bigkeys`와 `--memkeys` 결합하기

`--keystats`와 `--keystats-samples` 옵션을 사용하면 `--memkeys`와 `--bigkeys`를 결합하고 추가 분포 데이터를 함께 볼 수 있습니다.

```
$ redis-cli --keystats

# Scanning the entire keyspace to find the biggest keys and distribution information.
# Use -i 0.1 to sleep 0.1 sec per 100 SCAN commands (not usually needed).
# Use --cursor <n> to start the scan at the cursor <n> (usually after a Ctrl-C).
# Use --top <n> to display <n> top key sizes (default is 10).
# Ctrl-C to stop the scan.

100.00% ||||||||||||||||||||||||||||||||||||||||||||||||||||||||||||
Keys sampled: 55
Keys size:    1.30M

--- Top 10 key sizes ---
  1    1.00M MBbloomCF  "bikes:models"
  2  140.68K CMSk-TYPE  "bikes:profit"
  3  111.58K TopK-TYPE  "bikes:keywords"
  4    9.60K TDIS-TYPE  "bikes:sales"
  5    9.59K TDIS-TYPE  "racer_ages"
  6    7.00K stream     "race:italy"
  7    4.92K stream     "race:france"
  8    4.75K ReJSON-RL  "bikes:inventory"
  9    4.64K stream     "race:usa"
 10    1.26K ReJSON-RL  "bicycle:7"

--- Top size per type ---
list       bikes:finished is 104B
string     all_bikes is 120B
MBbloomCF  bikes:models is 1.00M
hash       bike:1:stats is 104B
stream     race:italy is 7.00K
TDIS-TYPE  bikes:sales is 9.60K
TopK-TYPE  bikes:keywords is 111.58K
set        bikes:racing:france is 120B
CMSk-TYPE  bikes:profit is 140.68K
zset       racer_scores is 168B
ReJSON-RL  bikes:inventory is 4.75K

--- Top length and cardinality per type ---
list       bikes:finished has 1 items
string     all_bikes has 36B
hash       bike:1:stats has 3 fields
stream     race:france has 4 entries
set        bikes:racing:france has 3 members
zset       racer_scores has 8 members

Key size Percentile Total keys
-------- ---------- -----------
     64B    0.0000%           3
    239B   50.0000%          28
    763B   75.0000%          42
   4.92K   87.5000%          49
   9.60K   93.7500%          52
 140.69K   96.8750%          54
   1.00M  100.0000%          55
Note: 0.01% size precision, Mean: 24.17K, StdDeviation: 138.12K

Key name length Percentile Total keys
--------------- ---------- -----------
            19B  100.0000%          55
Total key length is 495B (9B avg)

Type        Total keys  Keys % Tot size Avg size  Total length/card Avg ln/card
--------- ------------ ------- -------- -------- ------------------ -----------
list                 1   1.82%     104B     104B            1 items        1.00
string              16  29.09%    1.33K      85B               149B          9B
MBbloomCF            1   1.82%    1.00M    1.00M                 -           - 
hash                 1   1.82%     104B     104B           3 fields        3.00
stream               3   5.45%   16.56K    5.52K          8 entries        2.67
TDIS-TYPE            2   3.64%   19.19K    9.59K                 -           - 
TopK-TYPE            1   1.82%  111.58K  111.58K                 -           - 
set                  2   3.64%     208B     104B          5 members        2.50
CMSk-TYPE            1   1.82%  140.68K  140.68K                 -           - 
zset                 2   3.64%     304B     152B         11 members        5.50
ReJSON-RL           25  45.45%   15.38K     629B                 -           - 
```

## 키 목록 가져오기

(`KEYS *` 같은 명령을 사용할 때와 달리) Redis 서버를 차단하지 않는 방식으로 키 공간을 스캔하여 모든 키 이름을 출력하거나 특정 패턴으로 필터링할 수도 있습니다. 이 모드는 `--bigkeys` 옵션과 마찬가지로 [`SCAN`](https://redis.io/docs/latest/commands/scan/) 명령을 사용하므로, 데이터 집합이 변경되고 있으면 키가 여러 번 보고될 수 있지만, 반복을 시작할 때부터 있던 키라면 절대 누락되지 않습니다. 이 옵션이 사용하는 명령 때문에 이름이 `--scan`입니다.

```
$ redis-cli --scan | head -10
key-419
key-71
key-236
key-50
key-38
key-458
key-453
key-499
key-446
key-371
```

출력의 처음 10줄만 출력하기 위해 `head -10`을 사용한다는 점에 유의하세요.

스캔은 `--pattern` 옵션으로 [`SCAN`](https://redis.io/docs/latest/commands/scan/) 명령의 기본 패턴 매칭 기능을 사용할 수 있습니다.

```
$ redis-cli --scan --pattern '*-11*'
key-114
key-117
key-118
key-113
key-115
key-112
key-119
key-11
key-111
key-110
key-116
```

출력을 `wc` 명령으로 파이프하면 키 이름을 기준으로 특정 종류의 객체 수를 셀 수 있습니다.

```
$ redis-cli --scan --pattern 'user:*' | wc -l
3829433
```

`-i 0.01`을 사용하여 [`SCAN`](https://redis.io/docs/latest/commands/scan/) 명령 호출 사이에 지연을 추가할 수 있습니다.
이렇게 하면 명령이 느려지지만 서버의 부하가 크게 줄어듭니다.

## Pub/Sub 모드

CLI는 [`PUBLISH`](https://redis.io/docs/latest/commands/publish/) 명령을 사용하여 Redis Pub/Sub 채널에 메시지를 게시할 수 있습니다. 메시지를 받기 위해 채널을 구독하는 것은 다릅니다. 터미널이 차단되고 메시지를 기다리므로 `redis-cli`에서 특수 모드로 구현되어 있습니다. 다른 특수 모드와 달리 이 모드는 특수 옵션을 사용하여 활성화하는 것이 아니라, 대화형 모드나 명령 모드에서 사용할 수 있는 [`SUBSCRIBE`](https://redis.io/docs/latest/commands/subscribe/) 또는 [`PSUBSCRIBE`](https://redis.io/docs/latest/commands/psubscribe/) 명령을 사용하기만 하면 활성화됩니다.

```
$ redis-cli PSUBSCRIBE '*'
Reading messages... (press Ctrl-C to quit)
1) "PSUBSCRIBE"
2) "*"
3) (integer) 1
```

*reading messages* 메시지는 Pub/Sub 모드에 들어갔음을 보여 줍니다.
다른 클라이언트가 `redis-cli PUBLISH mychannel mymessage` 명령 등으로 어떤 채널에 메시지를 게시하면, Pub/Sub 모드의 CLI는 다음과 같은 내용을 표시합니다.

```
1) "pmessage"
2) "*"
3) "mychannel"
4) "mymessage"
```

이는 Pub/Sub 문제를 디버깅하는 데 매우 유용합니다.
Pub/Sub 모드를 종료하려면 `CTRL-C`를 누르세요.

## Redis에서 실행되는 명령 모니터링하기

Pub/Sub 모드와 마찬가지로 [`MONITOR`](https://redis.io/docs/latest/commands/monitor/) 명령을 사용하면 자동으로 모니터링 모드로 들어갑니다. 활성 Redis 인스턴스가 받는 모든 명령이 표준 출력에 출력됩니다.

```
$ redis-cli MONITOR
OK
1460100081.165665 [0 127.0.0.1:51706] "set" "shipment:8000736522714:status" "sorting"
1460100083.053365 [0 127.0.0.1:51707] "get" "shipment:8000736522714:status"
```

출력을 파이프할 수 있으므로 `grep` 같은 도구를 사용하여 특정 패턴을 모니터링할 수 있다는 점에 유의하세요.

## Redis 인스턴스의 지연 시간 모니터링하기

Redis는 지연 시간이 매우 중요한 상황에서 자주 사용됩니다. 지연 시간에는 클라이언트 라이브러리부터 네트워크 스택, Redis 인스턴스 자체에 이르기까지 애플리케이션 안의 여러 움직이는 부분이 관련됩니다.

`redis-cli`에는 Redis 인스턴스의 지연 시간을 연구하고 지연 시간의 최댓값, 평균, 분포를 이해하기 위한 여러 기능이 있습니다.

기본적인 지연 시간 확인 도구는 `--latency` 옵션입니다. 이 옵션을 사용하면 CLI는 Redis 인스턴스에 [`PING`](https://redis.io/docs/latest/commands/ping/) 명령을 보내고 응답을 받는 시간을 측정하는 루프를 실행합니다. 이 작업은 초당 100번 수행되며 통계는 콘솔에 실시간으로 업데이트됩니다.

```
$ redis-cli --latency
min: 0, max: 1, avg: 0.19 (427 samples)
```

통계는 밀리초 단위로 제공됩니다. 보통 매우 빠른 인스턴스의 평균 지연 시간은 `redis-cli` 자체를 실행하는 시스템의 커널 스케줄러로 인한 지연 시간 때문에 약간 과대평가되는 경향이 있습니다. 따라서 위의 평균 지연 시간 0.19는 실제로 0.01 이하일 수 있습니다.
하지만 대부분의 개발자는 몇 밀리초 이상의 이벤트에 관심이 있으므로 이는 보통 큰 문제가 아닙니다.

최대 지연 시간과 평균 지연 시간이 시간에 따라 어떻게 변하는지 연구하는 것이 유용할 때가 있습니다. `--latency-history` 옵션은 이러한 목적으로 사용됩니다. `--latency`와 똑같이 동작하지만 (기본적으로) 15초마다 새로운 샘플링 세션이 처음부터 시작됩니다.

```
$ redis-cli --latency-history
min: 0, max: 1, avg: 0.14 (1314 samples) -- 15.01 seconds range
min: 0, max: 1, avg: 0.18 (1299 samples) -- 15.00 seconds range
min: 0, max: 1, avg: 0.20 (113 samples)^C
```

샘플링 세션의 길이는 `-i <interval>` 옵션으로 변경할 수 있습니다.

가장 고급 지연 시간 연구 도구이지만 경험이 없는 사용자가 해석하기에는 가장 복잡한 도구는, 컬러 터미널을 사용하여 지연 시간의 스펙트럼을 표시하는 기능입니다. 샘플의 서로 다른 백분율을 나타내는 색상과 서로 다른 지연 시간 수치를 나타내는 여러 ASCII 문자로 된 출력을 볼 수 있습니다. 이 모드는 `--latency-dist` 옵션을 사용하여 활성화합니다.

```
$ redis-cli --latency-dist
(output not displayed, requires a color terminal, try it!)
```

`redis-cli` 안에는 상당히 특이한 또 다른 지연 시간 도구가 구현되어 있습니다.
이 도구는 Redis 인스턴스의 지연 시간이 아니라 `redis-cli`를 실행하는 컴퓨터의 지연 시간을 확인합니다. 이 지연 시간은 커널 스케줄러, 가상화된 인스턴스의 경우 하이퍼바이저 등에 내재된 것입니다.

이는 프로그래머에게 대부분 불투명하므로 Redis는 이를 *고유 지연 시간(intrinsic latency)*이라고 부릅니다.
원인이 될 수 있는 모든 명백한 요소와 관계없이 Redis 인스턴스의 지연 시간이 길다면, Redis 서버를 실행하고 있는 시스템에서 직접 이 특수 모드로 `redis-cli`를 실행하여 시스템이 낼 수 있는 최선의 성능이 어느 정도인지 확인해 볼 가치가 있습니다.

고유 지연 시간을 측정하면 이것이 기준선이며 Redis가 시스템보다 더 나을 수 없다는 것을 알 수 있습니다. 이 모드로 CLI를 실행하려면 `--intrinsic-latency <test-time>`을 사용하세요. 테스트 시간은 초 단위이며 테스트를 얼마나 오래 실행할지를 결정한다는 점에 유의하세요.

```
$ ./redis-cli --intrinsic-latency 5
Max latency so far: 1 microseconds.
Max latency so far: 7 microseconds.
Max latency so far: 9 microseconds.
Max latency so far: 11 microseconds.
Max latency so far: 13 microseconds.
Max latency so far: 15 microseconds.
Max latency so far: 34 microseconds.
Max latency so far: 82 microseconds.
Max latency so far: 586 microseconds.
Max latency so far: 739 microseconds.

65433042 total runs (avg latency: 0.0764 microseconds / 764.14 nanoseconds per run).
Worst run took 9671x longer than the average latency.
```

중요: 이 명령은 다른 호스트가 아니라 Redis 서버 인스턴스를 실행하는 컴퓨터에서 실행해야 합니다. Redis 인스턴스에 연결하지 않으며 로컬에서 테스트를 수행합니다.

위의 경우 시스템은 최악의 경우 지연 시간이 739마이크로초보다 나을 수 없으므로, 특정 쿼리가 때때로 1밀리초 미만으로 실행될 것으로 예상할 수 있습니다.

## RDB 파일의 원격 백업

Redis 복제의 첫 번째 동기화 중에 프라이머리와 복제본은 전체 데이터 집합을 RDB 파일 형태로 교환합니다. `redis-cli`는 이 기능을 활용하여, 어떤 Redis 인스턴스에서든 `redis-cli`를 실행하는 로컬 컴퓨터로 RDB 파일을 전송할 수 있는 원격 백업 기능을 제공합니다. 이 모드를 사용하려면 `--rdb <dest-filename>` 옵션으로 CLI를 호출하세요.

```
$ redis-cli --rdb /tmp/dump.rdb
SYNC sent to master, writing 13256 bytes to '/tmp/dump.rdb'
Transfer finished with success.
```

이는 Redis 인스턴스의 재해 복구용 RDB 백업이 존재하도록 보장하는 간단하지만 효과적인 방법입니다. 스크립트나 `cron` 작업에서 이 옵션을 사용할 때는 명령의 반환 값을 확인해야 합니다.
0이 아니면 다음 예제와 같이 오류가 발생한 것입니다.

```
$ redis-cli --rdb /tmp/dump.rdb
SYNC with master failed: -ERR Can't SYNC while not connected with my master
$ echo $?
1
```

## 복제본 모드

CLI의 복제본 모드는 Redis 개발자와 디버깅 작업에 유용한 고급 기능입니다.
프라이머리가 복제본에 쓰기를 전파하기 위해 복제 스트림으로 보내는 내용을 검사할 수 있습니다. 옵션 이름은 간단히 `--replica`입니다. 다음은 동작하는 예제입니다.

```
$ redis-cli --replica
SYNC with master, discarding 13256 bytes of bulk transfer...
SYNC done. Logging commands from master.
"PING"
"SELECT","0"
"SET","last_name","Enigk"
"PING"
"INCR","mycounter"
```

명령은 첫 번째 동기화의 RDB 파일을 버리는 것으로 시작한 다음, 받은 각 명령을 CSV 형식으로 기록합니다.

일부 명령이 복제본에 올바르게 복제되지 않는다고 생각한다면, 이는 무슨 일이 일어나고 있는지 확인하는 좋은 방법이며 버그 보고서를 개선하는 데도 유용한 정보입니다.

## LRU 시뮬레이션 수행하기

Redis는 흔히 [LRU 제거](../reference/eviction/index.md)를 사용하는 캐시로 사용됩니다.
키의 수와 (`maxmemory` 지시어로 지정한) 캐시에 할당된 메모리 양에 따라 캐시 적중과 실패의 양이 달라집니다. 때로는 적중률을 시뮬레이션하는 것이 캐시를 올바르게 프로비저닝하는 데 매우 유용합니다.

`redis-cli`에는 요청 패턴에 80-20% 멱법칙 분포를 사용하여 GET과 SET 작업의 시뮬레이션을 수행하는 특수 모드가 있습니다.
이는 20%의 키가 80%의 비율로 요청된다는 의미이며, 캐싱 시나리오에서 일반적인 분포입니다.

이론적으로 요청의 분포와 Redis 메모리 오버헤드가 주어지면 수학 공식을 사용하여 적중률을 해석적으로 계산할 수 있어야 합니다. 하지만 Redis는 서로 다른 LRU 설정(샘플 수)으로 구성할 수 있고, Redis에서 근사화된 LRU의 구현은 버전마다 많이 다릅니다. 마찬가지로 키당 메모리 양도 버전마다 다를 수 있습니다. 이것이 이 도구를 만든 이유입니다. 주된 동기는 Redis LRU 구현의 품질을 테스트하는 것이었지만, 이제는 주어진 버전이 원래 배포에 사용하려던 설정으로 어떻게 동작하는지 테스트하는 데도 유용합니다.

이 모드를 사용하려면 테스트의 키 수를 지정하고, 첫 번째 시도로 합리적인 `maxmemory` 설정을 구성하세요.

중요 참고 사항: Redis 구성에서 `maxmemory` 설정을 구성하는 것이 매우 중요합니다. 최대 메모리 사용량에 상한이 없으면 모든 키를 메모리에 저장할 수 있으므로 적중률이 결국 100%가 됩니다. 최대 메모리에 비해 너무 많은 키를 지정하면 결국 컴퓨터의 모든 RAM이 사용됩니다. 적절한 *maxmemory 정책*도 구성해야 하며, 대부분의 경우 `allkeys-lru`를 선택합니다.

다음 예제에서는 메모리 한도를 100MB로 구성하고 1천만 개의 키를 사용하여 LRU 시뮬레이션을 수행합니다.

경고: 테스트는 파이프라이닝을 사용하며 서버에 부하를 주므로 프로덕션 인스턴스에서 사용하지 마세요.

```
$ ./redis-cli --lru-test 10000000
156000 Gets/sec | Hits: 4552 (2.92%) | Misses: 151448 (97.08%)
153750 Gets/sec | Hits: 12906 (8.39%) | Misses: 140844 (91.61%)
159250 Gets/sec | Hits: 21811 (13.70%) | Misses: 137439 (86.30%)
151000 Gets/sec | Hits: 27615 (18.29%) | Misses: 123385 (81.71%)
145000 Gets/sec | Hits: 32791 (22.61%) | Misses: 112209 (77.39%)
157750 Gets/sec | Hits: 42178 (26.74%) | Misses: 115572 (73.26%)
154500 Gets/sec | Hits: 47418 (30.69%) | Misses: 107082 (69.31%)
151250 Gets/sec | Hits: 51636 (34.14%) | Misses: 99614 (65.86%)
```

프로그램은 매초 통계를 표시합니다. 처음 몇 초 동안 캐시가 채워지기 시작합니다. 이후 실패율은 예상할 수 있는 실제 수치로 안정됩니다.

```
120750 Gets/sec | Hits: 48774 (40.39%) | Misses: 71976 (59.61%)
122500 Gets/sec | Hits: 49052 (40.04%) | Misses: 73448 (59.96%)
127000 Gets/sec | Hits: 50870 (40.06%) | Misses: 76130 (59.94%)
124250 Gets/sec | Hits: 50147 (40.36%) | Misses: 74103 (59.64%)
```

특정 사용 사례에서는 59%의 실패율을 받아들일 수 없을 수 있습니다.
100MB의 메모리는 충분하지 않습니다. 0.5기가바이트의 메모리를 사용하는 예제를 살펴보세요. 몇 분 후 출력은 다음 수치로 안정됩니다.

```
140000 Gets/sec | Hits: 135376 (96.70%) | Misses: 4624 (3.30%)
141250 Gets/sec | Hits: 136523 (96.65%) | Misses: 4727 (3.35%)
140250 Gets/sec | Hits: 135457 (96.58%) | Misses: 4793 (3.42%)
140500 Gets/sec | Hits: 135947 (96.76%) | Misses: 4553 (3.24%)
```

500MB를 사용하면 키 수(1천만 개)와 분포(80-20 방식)에 충분한 공간이 있습니다.

## 사용법

```text
e: redis-cli [OPTIONS] [cmd [arg [arg ...]]]
 <hostname>      Server hostname (default: 127.0.0.1).
 <port>          Server port (default: 6379).
 <timeout>       Server connection timeout in seconds (decimals allowed).
                 Default timeout is 0, meaning no limit, depending on the OS.
 <socket>        Server socket (overrides hostname and port).
 <password>      Password to use when connecting to the server.
                 You can also use the REDISCLI_AUTH environment
                 variable to pass this password more safely
                 (if both are used, this argument takes precedence).
user <username>  Used to send ACL style 'AUTH username pass'. Needs -a.
pass <password>  Alias of -a for consistency with the new --user option.
askpass          Force user to input password with mask from STDIN.
                 If this argument is used, '-a' and REDISCLI_AUTH
                 environment variable will be ignored.
 <uri>           Server URI on format redis://user:password@host:port/dbnum
                 User, password and dbnum are optional. For authentication
                 without a username, use username 'default'. For TLS, use
                 the scheme 'rediss'.
 <repeat>        Execute specified command N times.
 <interval>      When -r is used, waits <interval> seconds per command.
                 It is possible to specify sub-second times like -i 0.1.
                 This interval is also used in --scan and --stat per cycle.
                 and in --bigkeys, --memkeys, --keystats, and --hotkeys per 100 cycles.
 <db>            Database number.
name <name>      Set the client name.
                 Start session in RESP2 protocol mode.
                 Start session in RESP3 protocol mode.
                 Read last argument from STDIN (see example below).
                 Read <tag> argument from STDIN (see example below).
 <delimiter>     Delimiter between response bulks for raw formatting (default: \n).
 <delimiter>     Delimiter between responses for raw formatting (default: \n).
                 Enable cluster mode (follow -ASK and -MOVED redirections).
                 Return exit error code when command execution fails.
                 Prefer IPv4 over IPv6 on DNS lookup.
                 Prefer IPv6 over IPv4 on DNS lookup.
raw              Use raw formatting for replies (default when STDOUT is
                 not a tty).
no-raw           Force formatted output even when STDOUT is not a tty.
quoted-input     Force input to be handled as quoted strings.
csv              Output in CSV format.
json             Output in JSON format (default RESP3, use -2 if you want to use with RESP2).
quoted-json      Same as --json, but produce ASCII-safe quoted strings, not Unicode.
show-pushes <yn> Whether to print RESP3 PUSH messages.  Enabled by default when
                 STDOUT is a tty but can be overridden with --show-pushes no.
stat             Print rolling stats about server: mem, clients, ...
latency          Enter a special mode continuously sampling latency.
                 Stats (min/max/avg) are reported in milliseconds with
                 sub-millisecond precision. If you use this mode in an
                 interactive session it runs forever displaying real-time
                 stats. Otherwise if --raw or --csv is specified, or if you
                 redirect the output to a non TTY, it samples the latency
                 for 1 second (you can use -i to change the interval), then
                 produces a single output and exits.
latency-history  Like --latency but tracking latency changes over time.
                 Default time interval is 15 sec. Change it using -i.
latency-percentiles <p1,p2,...>
                 Also report the given latency percentiles in milliseconds
                 (e.g. 50,99,99.9) in --latency and --latency-history modes.
                 Resolution is limited by the sample count: a percentile
                 finer than 100/samples resolves to the maximum, so use a
                 longer interval (-i) for meaningful high percentiles.
latency-dist     Shows latency as a spectrum, requires xterm 256 colors.
                 Default time interval is 1 sec. Change it using -i.
vset-recall <key> Enable VSIM recall test mode for the specified key
                 (that must be a vector set). Random vectors are created
                 mixing components from other elements. A VSIM is then
                 executed and checked against ground truth.
vset-recall-count <count> How many top elements to fetch per query.
vset-recall-ef <ef> HSNW EF (search effort) to use. Default 500.
vset-recall-ele <count> Number of elements used to compose query vectors
                        Default 1.
lru-test <keys>  Simulate a cache workload with an 80-20 distribution.
replica          Simulate a replica showing commands received from the master.
rdb <filename>   Transfer an RDB dump from remote server to local file.
                 Use filename of "-" to write to stdout.
functions-rdb <filename> Like --rdb but only get the functions (not the keys)
                 when getting the RDB dump file.
pipe             Transfer raw Redis protocol from stdin to server.
pipe-timeout <n> In --pipe mode, abort with error if after sending all data.
                 no reply is received within <n> seconds.
                 Default timeout: 30. Use 0 to wait forever.
bigkeys          Sample Redis keys looking for keys with many elements (complexity).
memkeys          Sample Redis keys looking for keys consuming a lot of memory.
memkeys-samples <n> Sample Redis keys looking for keys consuming a lot of memory.
                 And define number of key elements to sample
keystats         Sample Redis keys looking for keys memory size and length (combine bigkeys and memkeys).
keystats-samples <n> Sample Redis keys looking for keys memory size and length.
                 And define number of key elements to sample (only for memory usage).
cursor <n>       Start the scan at the cursor <n> (usually after a Ctrl-C).
                 Optionally used with --keystats and --keystats-samples.
top <n>          To display <n> top key sizes (default: 10).
                 Optionally used with --keystats and --keystats-samples.
hotkeys          Sample Redis keys looking for hot keys.
                 only works when maxmemory-policy is *lfu.
scan             List all keys using the SCAN command.
pattern <pat>    Keys pattern when using the --scan, --bigkeys, --memkeys,
                 --keystats or --hotkeys options (default: *).
count <count>    Count option when using the --scan, --bigkeys, --memkeys,
                 --keystats or --hotkeys (default: 10).
quoted-pattern <pat> Same as --pattern, but the specified string can be
                     quoted, in order to pass an otherwise non binary-safe string.
intrinsic-latency <sec> Run a test to measure intrinsic system latency.
                 The test will run for the specified amount of seconds.
eval <file>      Send an EVAL command using the Lua script at <file>.
ldb              Used with --eval enable the Redis Lua debugger.
ldb-sync-mode    Like --ldb but uses the synchronous Lua debugger, in
                 this mode the server is blocked and script changes are
                 not rolled back from the server memory.
cluster <command> [args...] [opts...]
                 Cluster Manager command and arguments (see below).
verbose          Verbose mode.
no-auth-warning  Don't show warning message when using password on command
                 line interface.
help             Output this help and exit.
version          Output version and exit.

ter Manager Commands:
e --cluster help to list all available cluster manager commands.

ples:
dis-cli -u redis://default:PASSWORD@localhost:6379/0
t /etc/passwd | redis-cli -x set mypasswd
dis-cli -D "" --raw dump key > key.dump && redis-cli -X dump_tag restore key2 0 dump_tag replace < key.dump
dis-cli -r 100 lpush mylist x
dis-cli -r 100 -i 1 info | grep used_memory_human:
dis-cli --quoted-input set '"null-\x00-separated"' value
dis-cli --eval myscript.lua key1 key2 , arg1 arg2 arg3
dis-cli --scan --pattern '*:12345*'
dis-cli --scan --pattern '*:12345*' --count 100

ote: when using --eval the comma separates KEYS[] from ARGV[] items)

 no command is given, redis-cli starts in interactive mode.
 "help" in interactive mode for information on available commands
settings.
```
