<!-- 원문: https://git-scm.com/docs/git-daemon | Git 레퍼런스 2.98.0 | 라이선스: GPL-2.0 | 번역 상태: 완료 -->

# git-daemon(1)

## 이름

git-daemon - Git 저장소를 위한 아주 단순한 서버

## 개요

```text
git daemon [--verbose] [--syslog] [--export-all]
	   [--timeout=<n>] [--init-timeout=<n>] [--max-connections=<n>]
	   [--strict-paths] [--base-path=<path>] [--base-path-relaxed]
	   [--user-path | --user-path=<path>]
	   [--interpolated-path=<pathtemplate>]
	   [--reuseaddr] [--detach] [--pid-file=<file>]
	   [--enable=<service>] [--disable=<service>]
	   [--allow-override=<service>] [--forbid-override=<service>]
	   [--access-hook=<path>] [--[no-]informative-errors]
	   [--inetd |
	     [--listen=<host-or-ipaddr>] [--port=<n>]
	     [--user=<user> [--group=<group>]]]
	   [--log-destination=(stderr|syslog|none)]
	   [<directory>…]
```

## 설명

보통 "DEFAULT_GIT_PORT" 포트, 즉 9418에서 연결을 기다리는 아주 단순한 TCP Git 데몬입니다. 서비스를 요청하는 연결을 기다리다가, 해당 서비스가 활성화되어 있으면 제공합니다.

데몬은 디렉터리에 특수 파일 "git-daemon-export-ok"가 있는지 확인하며, (`--export-all` 매개변수를 지정하지 않는 한) 이 방식으로 내보내기 대상임을 명시적으로 표시하지 않은 Git 디렉터리는 내보내기를 거부합니다. `git daemon` 인수로 디렉터리 경로를 전달하면 그 디렉터리 안의 저장소만 제공합니다.

기본적으로 `upload-pack` 서비스만 활성화되어 있으며, 이 서비스는 `git fetch`, `git pull`, `git clone`에서 호출되는 `git fetch-pack`과 `git ls-remote` 클라이언트에 서비스를 제공합니다.

이는 읽기 전용 업데이트, 즉 Git 저장소에서 풀하는 경우에 매우 적합합니다.

`git archive`에 서비스를 제공하는 `upload-archive`도 있습니다.

## 옵션

`--strict-paths`

:   경로를 정확히 일치시키고(즉 실제 경로가 "/foo/repo.git"이나 "/foo/repo/.git"일 때 "/foo/repo"를 허용하지 않음) 사용자 기준 상대 경로를 처리하지 않습니다. 이 옵션이 활성화되어 있고 디렉터리 인수가 제공되지 않으면 `git daemon`은 시작을 거부합니다.

`--base-path=<path>`

:   모든 경로 요청을 주어진 경로를 기준으로 한 상대 경로로 다시 매핑합니다. 일종의 "Git 루트"입니다. `example.com`에서 `--base-path=/srv/git`으로 `git daemon`을 실행한 다음 나중에 `git://example.com/hello.git`에서 풀하려고 하면, `git daemon`은 경로를 `/srv/git/hello.git`으로 해석합니다.

`--base-path-relaxed`

:   `--base-path`가 활성화된 상태에서 저장소 조회가 실패하면, 이 옵션이 있을 때 `git daemon`은 기본 경로를 앞에 붙이지 않고 조회를 시도합니다. 이전 경로를 계속 허용하면서 `--base-path` 사용으로 전환할 때 유용합니다.

`--interpolated-path=<pathtemplate>`

:   가상 호스팅을 지원하기 위해 보간된 경로 템플릿을 사용하여 대체 경로를 동적으로 구성할 수 있습니다. 템플릿은 클라이언트가 제공한 대상 호스트 이름을 모두 소문자로 변환한 `%H`, 정규 호스트 이름인 `%CH`, 서버의 IP 주소인 `%IP`, 포트 번호인 `%P`, 지정한 저장소의 절대 경로인 `%D`를 지원합니다. 보간한 후에는 경로가 디렉터리 목록에 있는지 유효성을 검사합니다.

`--export-all`

:   `git-daemon-export-ok` 파일이 없더라도 Git 저장소처럼 보이는(*objects*와 *refs* 하위 디렉터리가 있는) 모든 디렉터리에서 풀하는 것을 허용합니다.

`--inetd`

:   서버를 inetd 서비스로 실행합니다. `--syslog`를 함께 적용합니다(`--log-destination=`으로 재정의할 수 있습니다). `--detach`, `--port`, `--listen`, `--user`, `--group` 옵션과 함께 사용할 수 없습니다.

`--listen=<host-or-ipaddr>`

:   특정 IP 주소나 호스트 이름에서 연결을 기다립니다. IP 주소는 IPv4 주소이거나, 지원되는 경우 IPv6 주소일 수 있습니다. IPv6가 지원되지 않으면 `--listen=<hostname>`도 지원되지 않으며 `--listen`에는 IPv4 주소를 지정해야 합니다. 여러 번 지정할 수 있습니다. `--inetd` 옵션과 함께 사용할 수 없습니다.

`--port=<n>`

:   다른 포트에서 연결을 기다립니다. `--inetd` 옵션과 함께 사용할 수 없습니다.

`--init-timeout=<n>`

:   연결이 수립된 시점부터 클라이언트 요청을 받을 때까지의 타임아웃(초)입니다(요청은 사실상 즉시 와야 하므로 보통 꽤 작은 값입니다).

`--timeout=<n>`

:   특정 클라이언트 하위 요청에 대한 타임아웃(초)입니다. 서버가 하위 요청을 처리하는 데 걸리는 시간과 다음 클라이언트 요청을 기다리는 시간을 포함합니다.

`--max-connections=<n>`

:   동시 클라이언트의 최대 수이며, 기본값은 32입니다. 제한을 없애려면 0으로 설정하세요.

`--syslog`

:   `--log-destination=syslog`의 줄임입니다.

`--log-destination=<destination>`

:   로그 메시지를 지정한 대상으로 보냅니다. 이 옵션이 `--verbose`를 함께 적용하지는 않으므로 기본적으로 오류 상황만 기록된다는 점에 유의하세요. `<destination>`은 다음 중 하나여야 합니다.

    `stderr`

    :   표준 오류에 씁니다. `--detach`를 지정하면 프로세스가 실제 표준 오류와 연결을 끊으므로 이 대상은 사실상 `none`과 같아진다는 점에 유의하세요.

    `syslog`

    :   `git-daemon` 식별자를 사용하여 syslog에 씁니다.

    `none`

    :   모든 로깅을 비활성화합니다.

    기본 대상은 `--inetd`나 `--detach`를 지정하면 `syslog`이고, 그렇지 않으면 `stderr`입니다.

`--user-path`
`--user-path=<path>`

:   요청에서 ~user 표기법을 사용할 수 있게 합니다. 매개변수 없이 지정하면 git://host/~alice/foo에 대한 요청은 사용자 `alice`의 홈 디렉터리에 있는 *foo* 저장소에 접근하는 요청으로 간주합니다. `--user-path=<path>`를 지정하면 같은 요청을 사용자 `alice`의 홈 디렉터리에 있는 `<path>/foo` 저장소에 접근하는 요청으로 간주합니다.

`--verbose`

:   들어오는 연결과 요청된 파일에 대한 세부 정보를 기록합니다.

`--reuseaddr`

:   수신 대기 소켓을 바인딩할 때 `SO_REUSEADDR`을 사용합니다. 이렇게 하면 이전 연결이 타임아웃될 때까지 기다리지 않고 서버를 다시 시작할 수 있습니다.

`--detach`

:   셸에서 분리합니다. `--syslog`를 함께 적용합니다.

`--pid-file=<file>`

:   프로세스 ID를 `<file>`에 저장합니다. 데몬을 `--inetd`로 실행하면 무시됩니다.

`--user=<user>`
`--group=<group>`

:   서비스 루프에 들어가기 전에 데몬의 uid와 gid를 변경합니다. `--group` 없이 `--user`만 지정하면 해당 사용자의 기본 그룹 ID를 사용합니다. 옵션 값은 `getpwnam`(`3`)과 `getgrnam`(`3`)에 전달되며 숫자 ID는 지원하지 않습니다.

    `--inetd`와 함께 사용할 때 이 옵션들을 지정하면 오류입니다. 필요하면 `git daemon`을 실행하기 전에 inet 데몬의 기능을 사용하여 같은 효과를 얻으세요.

    사용자 ID를 전환하는 많은 프로그램과 마찬가지로, 이 데몬은 `upload-pack`과 `receive-pack` 같은 git 프로그램을 실행할 때 `HOME` 같은 환경 변수를 재설정하지 않습니다. 이 옵션을 사용할 때는 데몬을 시작하기 전에 `HOME`이 `<user>`의 홈 디렉터리를 가리키도록 설정하여 내보내고, 그 디렉터리의 모든 Git 구성 파일을 `<user>`가 읽을 수 있는지 확인하는 것이 좋습니다.

`--enable=<service>`
`--disable=<service>`

:   서비스를 사이트 전체의 기본값으로 활성화/비활성화합니다. 사이트 전체에서 비활성화된 서비스라도, 재정의 가능하다고 표시되어 있고 저장소가 구성 항목으로 서비스를 활성화하면 저장소별로 활성화할 수 있다는 점에 유의하세요.

`--allow-override=<service>`
`--forbid-override=<service>`

:   저장소별 구성으로 사이트 전체의 기본값을 재정의하는 것을 허용/금지합니다. 기본적으로 모든 서비스를 재정의할 수 있습니다.

`--informative-errors`
`--no-informative-errors`

:   자세한 오류 알림을 켜면 git-daemon은 "no such repository"와 "repository not exported" 같은 상황을 구분하여 더 상세한 오류를 클라이언트에 보고합니다. 클라이언트에는 더 편리하지만, 내보내지 않은 저장소의 존재에 관한 정보가 유출될 수 있습니다. 자세한 오류 알림을 활성화하지 않으면 모든 오류는 클라이언트에 "access denied"로 보고됩니다. 기본값은 `--no-informative-errors`입니다.

`--access-hook=<path>`

:   클라이언트가 연결할 때마다 먼저 &lt;path&gt;로 지정한 외부 명령을 실행합니다. 이때 서비스 이름(예: "upload-pack"), 저장소 경로, 호스트 이름(`%H`), 정규 호스트 이름(`%CH`), IP 주소(`%IP`), TCP 포트(`%P`)를 명령줄 인수로 전달합니다. 외부 명령은 0이 아닌 상태로 종료하여 서비스를 거절할 수 있습니다(또는 0 상태로 종료하여 허용할 수 있습니다). 이 결정을 내릴 때 $REMOTE_ADDR과 `$REMOTE_PORT` 환경 변수를 살펴 요청자에 관한 정보를 알아낼 수도 있습니다.

    외부 명령은 서비스를 거절할 때 요청자에게 오류 메시지로 보낼 한 줄을 선택적으로 표준 출력에 쓸 수 있습니다.

`<directory>`

:   나머지 인수는 디렉터리 목록을 제공합니다. 디렉터리를 지정하면 `git-daemon` 프로세스는 요청된 디렉터리가 이 디렉터리들 중 하나에 포함된 경우에만 제공합니다. `--strict-paths`를 지정하면 요청된 디렉터리가 이 디렉터리들 중 하나와 정확히 일치해야 합니다.

## 서비스

이 서비스들은 이 명령의 명령줄 옵션으로 전역에서 활성화/비활성화할 수 있습니다. 더 세밀한 제어가 필요하면(예를 들어 데몬이 제공하는 저장소 중 선택한 몇 곳에서만 `git archive`를 실행하도록 허용하려면) 저장소별 구성 파일을 사용하여 활성화하거나 비활성화할 수 있습니다.

upload-pack

:   `git fetch-pack`과 `git ls-remote` 클라이언트에 서비스를 제공합니다. 기본적으로 활성화되어 있지만, 저장소에서 `daemon.uploadpack` 구성 항목을 `false`로 설정하여 비활성화할 수 있습니다.

upload-archive

:   `git archive --remote`에 서비스를 제공합니다. 기본적으로 비활성화되어 있지만, 저장소에서 `daemon.uploadarch` 구성 항목을 `true`로 설정하여 활성화할 수 있습니다.

receive-pack

:   익명 푸시를 허용하여 `git send-pack` 클라이언트에 서비스를 제공합니다. 프로토콜에 인증이 *없으므로*(다시 말해 누구나 참조 제거를 포함하여 무엇이든 저장소에 푸시할 수 있으므로) 기본적으로 비활성화되어 있습니다. 모두가 우호적인 폐쇄된 LAN 환경만을 위한 것입니다. 이 서비스는 `daemon.receivepack` 구성 항목을 `true`로 설정하여 활성화할 수 있습니다.

## 예제

/etc/services에 다음 내용이 있다고 가정합니다.

:   <span></span>

    ```text
    $ grep 9418 /etc/services
    git             9418/tcp                # Git Version Control System
    ```

inetd 서버로 실행하는 *git daemon*

:   `/pub/foo` 또는 `/pub/bar` 안의 모든 저장소를 처리하는 inetd 서비스로 *git daemon*을 설정하려면, 다음과 같은 항목을 `/etc/inetd`에 모두 한 줄로 넣으세요.

    ```text
            git stream tcp nowait nobody  /usr/bin/git
                    git daemon --inetd --verbose --export-all
                    /pub/foo /pub/bar
    ```

가상 호스트를 위한 inetd 서버로서의 *git daemon*

:   *git daemon*을 서로 다른 가상 호스트 `www.example.com`과 `www.example.org`의 저장소를 처리하는 inetd 서비스로 설정하려면, `/etc/inetd`에 다음과 같은 항목을 모두 한 줄로 넣으세요.

    ```text
            git stream tcp nowait nobody /usr/bin/git
                    git daemon --inetd --verbose --export-all
                    --interpolated-path=/pub/%H%D
                    /pub/www.example.org/software
                    /pub/www.example.com/software
                    /software
    ```

    이 예에서 루트 수준 디렉터리 `/pub`에는 지원하는 가상 호스트 이름마다 하위 디렉터리가 있습니다. 또한 두 호스트 모두 저장소를 단순히 `git://www.example.com/software/repo.git`처럼 알립니다. 1.4.0 이전 클라이언트를 위해 `/software`에서 적절한 기본 저장소로 향하는 심볼릭 링크를 만들 수도 있습니다.

가상 호스트를 위한 일반 데몬으로서의 *git daemon*

:   `git daemon`을 IP 주소를 바탕으로 여러 가상 호스트의 저장소를 처리하는, inetd가 아닌 일반 서비스로 설정하려면 다음과 같이 데몬을 시작하세요.

    ```text
            git daemon --verbose --export-all
                    --interpolated-path=/pub/%IP/%D
                    /pub/192.168.1.200/software
                    /pub/10.10.220.23/software
    ```

    이 예에서 루트 수준 디렉터리 `/pub`에는 지원하는 가상 호스트 IP 주소마다 하위 디렉터리가 있습니다. 다만 호스트 이름이 이 IP 주소들에 대응한다면 여전히 호스트 이름으로도 저장소에 접근할 수 있습니다.

저장소별로 서비스를 선택하여 활성화/비활성화하기

:   저장소에 대해 `git archive --remote`를 활성화하고 `git fetch`를 비활성화하려면, 저장소의 구성 파일(즉 `HEAD`, *refs*, *objects* 옆에 있는 *config* 파일)에 다음 내용을 넣으세요.

    ```text
            [daemon]
                    uploadpack = false
                    uploadarch = true
    ```

## 환경

`git daemon`은 연결한 클라이언트의 IP 주소를 알 수 있으면 `REMOTE_ADDR`을 그 주소로 설정합니다. `REMOTE_ADDR`은 서비스를 수행할 때 호출되는 훅의 환경에서 사용할 수 있습니다.

## GIT

[git(1)](git.md) 모음의 일부입니다.
