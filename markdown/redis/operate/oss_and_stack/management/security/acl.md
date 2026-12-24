<!-- 원문: https://redis.io/docs/latest/operate/oss_and_stack/management/security/acl/ | Redis  | 라이선스: CC BY-NC-SA 4.0 | 번역 상태: 완료 -->

# ACL

Redis 접근 제어 목록(Access Control List)

접근 제어 목록(Access Control List)의 줄임말인 Redis ACL은 특정 연결에서 실행할
수 있는 명령과 접근할 수 있는 키를 제한할 수 있게 하는 기능입니다. 동작 방식은
다음과 같습니다. 클라이언트는 연결한 후 인증을 위해 사용자 이름과 유효한
비밀번호를 제공해야 합니다. 인증에 성공하면 연결은 주어진 사용자 및 그 사용자의
제한과 연결됩니다. 새 연결이 이미 "default" 사용자로 인증되어 있도록 Redis를
구성할 수 있습니다(이것이 기본 구성입니다). default 사용자를 구성하면 부수 효과로,
명시적으로 인증되지 않은 연결에 특정 기능의 일부만 제공할 수
있게 됩니다.

기본 구성에서 Redis 6(ACL이 있는 첫 번째 버전)은 이전 버전의 Redis와 똑같이
동작합니다. 모든 새 연결은 가능한 모든 명령을 호출하고 모든 키에 접근할 수
있으므로, ACL 기능은 이전 클라이언트 및 애플리케이션과 하위 호환됩니다.
**requirepass** 구성 지시어를 사용하여 비밀번호를 구성하는 이전 방식도 예상대로
계속 동작합니다. 하지만 이제는 default 사용자의 비밀번호를
설정합니다.

Redis [`AUTH`](https://redis.io/docs/latest/commands/auth/) 명령은 Redis 6에서 확장되어 이제 두 인수 형태로
사용할 수 있습니다.

```
AUTH <username> <password>
```

다음은 이전 형태의 예제입니다.

```
AUTH <password>
```

이 경우 인증에 사용하는 사용자 이름은 "default"이므로, 비밀번호만 지정하면
default 사용자로 인증하려는 것을 의미합니다. 이는 하위 호환성을
제공합니다.

## ACL이 유용한 경우

ACL을 사용하기 전에 이 보호 계층을 구현하여 달성하려는 목표가 무엇인지 스스로
물어보는 것이 좋습니다. 일반적으로 ACL이 잘 충족하는 주요 목표는
두 가지입니다.

1. 명령과 키에 대한 접근을 제한하여 보안을 개선하려고 합니다. 신뢰할 수 없는 클라이언트는 접근할 수 없고, 신뢰할 수 있는 클라이언트는 필요한 작업을 수행하기 위한 데이터베이스의 최소 접근 수준만 갖게 됩니다. 예를 들어 특정 클라이언트는 읽기 전용 명령만 실행할 수 있게 할 수 있습니다.
2. 운영 안전성을 개선하려고 합니다. Redis에 접근하는 프로세스나 사람이 소프트웨어 오류나 수동 실수로 데이터나 구성을 손상시킬 수 없게 됩니다. 예를 들어 Redis에서 지연된 작업을 가져오는 워커에는 [`FLUSHALL`](https://redis.io/docs/latest/commands/flushall/), [`FLUSHDB`](https://redis.io/docs/latest/commands/flushdb/) 또는 [`SWAPDB`](https://redis.io/docs/latest/commands/swapdb/)를 호출할 권한이 필요하지 않습니다.

ACL의 또 다른 일반적인 용도는 관리형 Redis 인스턴스와 관련이 있습니다. Redis는
내부의 다른 고객을 위해 Redis 인프라를 담당하는 회사 내부 팀이 관리형 서비스로
제공하거나, 클라우드 제공자가 서비스형 소프트웨어(SaaS) 형태로 제공하는
경우가 많습니다. 두 경우 모두 고객이 구성 명령을 사용할 수 없도록 해야
합니다.

## ACL 명령으로 ACL 구성하기

ACL은 주어진 사용자가 할 수 있는 일을 설명하는 DSL(도메인 특화 언어)을 사용하여
정의합니다. 이러한 규칙은 항상 첫 번째부터 마지막까지 왼쪽에서 오른쪽으로
적용됩니다. 사용자가 실제로 무엇을 할 수 있는지 이해하는 데 규칙의 순서가
중요한 경우가 있기 때문입니다.

기본적으로 *default*라는 단일 사용자가 정의되어 있습니다. [`ACL LIST`](https://redis.io/docs/latest/commands/acl-list/)
명령을 사용하여 현재 활성화된 ACL을 확인하고, 기본값으로 구성되어 새로 시작된
Redis 인스턴스의 구성이 어떤지 확인할 수
있습니다.

```
> ACL LIST
1) "user default on nopass ~* &* +@all"
```

위의 명령은 사용자에게 설정된 현재 ACL을 다시 설명으로 변환하여 Redis 구성
파일에서 사용하는 것과 같은 형식으로 사용자 목록을
보고합니다.

각 줄의 처음 두 단어는 "user"와 그 뒤의 사용자 이름입니다. 다음 단어는 서로
다른 것을 설명하는 ACL 규칙입니다. 규칙의 동작 방식은 자세히 보여 드리겠지만,
지금은 default 사용자가 활성 상태이고(on), 비밀번호가 필요하지 않고(nopass),
가능한 모든 키(`~*`)와 Pub/Sub 채널(`&*`)에 접근하고, 가능한 모든 명령을 호출할
수 있도록(`+@all`) 구성되어 있다고만 말해도 충분합니다.

또한 default 사용자의 특수한 경우, *nopass* 규칙이 있으면 명시적인
[`AUTH`](https://redis.io/docs/latest/commands/auth/) 호출 없이 새 연결이 자동으로 default 사용자로
인증됨을 의미합니다.

## ACL 규칙

다음은 유효한 ACL 규칙 목록입니다. 어떤 규칙은 플래그를 활성화하거나 제거하거나,
사용자 ACL에 주어진 변경을 수행하는 데 사용하는 단일 단어입니다. 다른 규칙은
명령이나 범주 이름, 키 패턴 등과 연결하는 문자
접두사입니다.

사용자 활성화 및 금지:

- `on`: 사용자를 활성화합니다. 이 사용자로 인증할 수 있습니다.
- `off`: 사용자를 금지합니다. 더 이상 이 사용자로 인증할 수 없습니다. 하지만 이전에 인증된 연결은 계속 동작합니다. default 사용자가 *off*로 표시되어 있으면 새 연결은 인증되지 않은 상태로 시작하며, default 사용자 구성과 관계없이 어떤 방식으로든 인증하려면 사용자가 [`AUTH`](https://redis.io/docs/latest/commands/auth/)를 보내거나 AUTH 옵션과 함께 [`HELLO`](https://redis.io/docs/latest/commands/hello/)를 보내야 한다는 점에 유의하세요.

명령 허용 및 금지:

- `+<command>`: 사용자가 호출할 수 있는 명령 목록에 명령을 추가합니다. 하위 명령을 허용하기 위해 `|`와 함께 사용할 수 있습니다(예: "+config|get").
- `-<command>`: 사용자가 호출할 수 있는 명령 목록에서 명령을 제거합니다. Redis 7.0부터 하위 명령을 차단하기 위해 `|`와 함께 사용할 수 있습니다(예: "-config|set").
- `+@<category>`: 해당 범주의 모든 명령을 사용자가 호출할 수 있도록 추가합니다. 유효한 범주는 @admin, @set, @sortedset 등이며, [`ACL CAT`](https://redis.io/docs/latest/commands/acl-cat/) 명령을 호출하여 전체 목록을 볼 수 있습니다. 특수 범주 @all은 현재 서버에 있는 명령과 앞으로 모듈을 통해 로드될 명령을 모두 포함하는 모든 명령을 의미합니다.
- `-@<category>`: `+@<category>`와 같지만 클라이언트가 호출할 수 있는 명령 목록에서 명령을 제거합니다.
- `+<command>|first-arg`: 달리 비활성화된 명령의 특정 첫 번째 인수를 허용합니다. 하위 명령이 없는 명령에서만 지원되며, -SELECT|1 같은 부정 형태로는 허용되지 않고 "+"로 시작하는 추가 형태만 허용됩니다. 이 기능은 사용 중단되었으며 향후 제거될 수 있습니다.
- `allcommands`: +@all의 별칭입니다. 모듈 시스템을 통해 앞으로 로드되는 모든 명령을 실행할 수 있음을 의미한다는 점에 유의하세요.
- `nocommands`: -@all의 별칭입니다.

특정 키와 키 권한 허용 및 금지:

- `~<pattern>`: 명령의 일부로 언급할 수 있는 키 패턴을 추가합니다. 예를 들어 `~*`는 모든 키를 허용합니다. 패턴은 [`KEYS`](https://redis.io/docs/latest/commands/keys/)의 패턴과 같은 glob 방식 패턴입니다. 여러 패턴을 지정할 수 있습니다.
- `%R~<pattern>`: (Redis 7.0 이상에서 사용 가능) 지정한 읽기 키 패턴을 추가합니다. 일반 키 패턴과 비슷하게 동작하지만 주어진 패턴과 일치하는 키에서 읽을 권한만 부여합니다. 자세한 내용은 [키 권한](#key-permissions)을 참고하세요.
- `%W~<pattern>`: (Redis 7.0 이상에서 사용 가능) 지정한 쓰기 키 패턴을 추가합니다. 일반 키 패턴과 비슷하게 동작하지만 주어진 패턴과 일치하는 키에 쓸 권한만 부여합니다. 자세한 내용은 [키 권한](#key-permissions)을 참고하세요.
- `%RW~<pattern>`: (Redis 7.0 이상에서 사용 가능) `~<pattern>`의 별칭입니다.
- `allkeys`: `~*`의 별칭입니다.
- `resetkeys`: 허용된 키 패턴 목록을 비웁니다. 예를 들어 ACL `~foo:* ~bar:* resetkeys ~objects:*`는 클라이언트가 패턴 `objects:*`와 일치하는 키에만 접근하도록 허용합니다.

Pub/Sub 채널 허용 및 금지:

- `&<pattern>`: (Redis 6.2 이상에서 사용 가능) 사용자가 접근할 수 있는 Pub/Sub 채널의 glob 방식 패턴을 추가합니다. 여러 채널 패턴을 지정할 수 있습니다. 패턴 일치는 [`PUBLISH`](https://redis.io/docs/latest/commands/publish/)와 [`SUBSCRIBE`](https://redis.io/docs/latest/commands/subscribe/)에서 언급된 채널에 대해서만 수행되며, [`PSUBSCRIBE`](https://redis.io/docs/latest/commands/psubscribe/)에는 채널 패턴과 사용자에게 허용된 패턴 사이의 리터럴 일치가 필요하다는 점에 유의하세요.
- `allchannels`: 사용자가 모든 Pub/Sub 채널에 접근할 수 있게 하는 `&*`의 별칭입니다.
- `resetchannels`: 허용된 채널 패턴 목록을 비우고, 사용자의 Pub/Sub 클라이언트가 더 이상 각각의 채널이나 채널 패턴에 접근할 수 없게 되면 연결을 끊습니다.

사용자의 유효한 비밀번호 구성:

- `><password>`: 이 비밀번호를 사용자의 유효한 비밀번호 목록에 추가합니다. 예를 들어 `>mypass`는 "mypass"를 유효한 비밀번호 목록에 추가합니다. 이 지시어는 *nopass* 플래그(뒤에 나옴)를 지웁니다. 모든 사용자는 비밀번호를 몇 개든 가질 수 있습니다.
- `<<password>`: 유효한 비밀번호 목록에서 이 비밀번호를 제거합니다. 제거하려는 비밀번호가 실제로 설정되어 있지 않으면 오류가 발생합니다.
- `#<hash>`: 이 SHA-256 해시 값을 사용자의 유효한 비밀번호 목록에 추가합니다. 이 해시 값은 ACL 사용자에 대해 입력한 비밀번호의 해시와 비교됩니다. 이를 통해 사용자는 `acl.conf` 파일에 평문 비밀번호를 저장하는 대신 해시를 저장할 수 있습니다. 비밀번호 해시는 64자여야 하고 소문자 16진수 문자만 포함해야 하므로 SHA-256 해시 값만 허용됩니다.
- `!<hash>`: 유효한 비밀번호 목록에서 이 해시 값을 제거합니다. 해시 값으로 지정된 비밀번호를 모르지만 사용자에게서 해당 비밀번호를 제거하고 싶을 때 유용합니다.
- `nopass`: 사용자의 설정된 비밀번호가 모두 제거되고, 사용자는 비밀번호가 필요하지 않은 것으로 표시됩니다. 즉 이 사용자에 대해 모든 비밀번호가 통합니다. default 사용자에 이 지시어를 사용하면 명시적인 AUTH 명령 없이 모든 새 연결이 즉시 default 사용자로 인증됩니다. *resetpass* 지시어는 이 상태를 지운다는 점에 유의하세요.
- `resetpass`: 허용된 비밀번호 목록을 비우고 *nopass* 상태를 제거합니다. *resetpass* 이후 사용자에게는 연결된 비밀번호가 없으며, 비밀번호를 추가하거나 나중에 *nopass*로 설정하지 않으면 인증할 방법이 없습니다.

*참고: 사용자가 nopass로 표시되어 있지 않고 유효한 비밀번호 목록도 없으면, 그 사용자로 로그인할 방법이 없으므로 사실상 사용할 수 없습니다.*

사용자의 선택자 구성:

- `(<rule list>)`: (Redis 7.0 이상에서 사용 가능) 규칙을 일치시킬 새 선택자를 만듭니다. 선택자는 사용자 권한 다음에 평가되며, 정의된 순서에 따라 평가됩니다. 명령이 사용자 권한이나 선택자 중 하나와 일치하면 허용됩니다. 자세한 내용은 [선택자](#selectors)를 참고하세요.
- `clearselectors`: (Redis 7.0 이상에서 사용 가능) 사용자에게 연결된 모든 선택자를 삭제합니다.

사용자 재설정:

- `reset` 다음 작업을 수행합니다: resetpass, resetkeys, resetchannels, allchannels(acl-pubsub-default가 설정된 경우), off, clearselectors, -@all. 사용자는 생성 직후와 같은 상태로 돌아갑니다.

## ACL SETUSER 명령으로 사용자 ACL 만들고 편집하기

사용자는 두 가지 주요 방법으로 만들고 수정할 수 있습니다.

1. ACL 명령과 그 하위 명령 [`ACL SETUSER`](https://redis.io/docs/latest/commands/acl-setuser/)를 사용합니다.
2. 사용자를 정의할 수 있는 서버 구성을 수정하고 서버를 다시 시작합니다. *외부 ACL 파일*을 사용하면 [`ACL LOAD`](https://redis.io/docs/latest/commands/acl-load/)를 호출하기만 하면 됩니다.

이 절에서는 [`ACL`](https://redis.io/docs/latest/commands/acl/) 명령을 사용하여 사용자를 정의하는 방법을
배웁니다. 이 지식이 있으면 구성 파일을 통해 같은 작업을 하는 것은 간단합니다.
구성에서 사용자를 정의하는 것은 별도의 절로 다룰 만하므로 나중에 따로
설명합니다.

먼저 가장 단순한 [`ACL SETUSER`](https://redis.io/docs/latest/commands/acl-setuser/) 명령 호출을 시도해 보세요.

```
> ACL SETUSER alice
OK
```

[`ACL SETUSER`](https://redis.io/docs/latest/commands/acl-setuser/) 명령은 사용자 이름과 사용자에게 적용할 ACL 규칙
목록을 받습니다. 하지만 위의 예제에서는 규칙을 전혀 지정하지 않았습니다.
이렇게 하면 사용자가 없는 경우 새 사용자의 기본값을 사용하여 사용자를 만들기만
합니다. 사용자가 이미 있으면 위의 명령은 아무 일도 하지 않습니다.

기본 사용자 상태를 확인합니다.

```
> ACL LIST
1) "user alice off resetchannels -@all"
2) "user default on nopass ~* &* +@all"
```

새 사용자 "alice"는 다음과 같습니다.

- off 상태이므로 사용자 "alice"에 대해 [`AUTH`](https://redis.io/docs/latest/commands/auth/)가 동작하지 않습니다.
- 사용자에게 설정된 비밀번호도 없습니다.
- 어떤 명령에도 접근할 수 없습니다. 사용자는 기본적으로 어떤 명령에도 접근할 수 없는 상태로 생성되므로 위 출력의 `-@all`은 생략할 수 있지만, [`ACL LIST`](https://redis.io/docs/latest/commands/acl-list/)는 암시적이기보다 명시적이려고 한다는 점에 유의하세요.
- 사용자가 접근할 수 있는 키 패턴이 없습니다.
- 사용자가 접근할 수 있는 Pub/Sub 채널이 없습니다.

새 사용자는 기본적으로 제한적인 권한으로 생성됩니다. Redis 6.2부터 ACL은 Pub/Sub 채널 접근 관리도 제공합니다. Redis 6.2로 업그레이드할 때 버전 6.0과의 하위 호환성을 보장하기 위해 새 사용자에게는 기본적으로 'allchannels' 권한이 부여됩니다. `acl-pubsub-default` 구성 지시어를 통해 기본값을 `resetchannels`로 설정할 수 있습니다.

7.0부터는 더 나은 보안을 제공하기 위해 기본적으로 채널 접근을 제한하도록 `acl-pubsub-default` 값이 `resetchannels`로 설정됩니다.
이전 버전과 호환되도록 `acl-pubsub-default` 구성 지시어를 통해 기본값을 `allchannels`로 설정할 수 있습니다.

이러한 사용자는 전혀 쓸모가 없습니다. 활성 상태이고, 비밀번호가 있으며,
[`GET`](https://redis.io/docs/latest/commands/get/) 명령만으로 "cached:" 문자열로 시작하는 키 이름에만
접근할 수 있도록 사용자를 정의해 보겠습니다.

```
> ACL SETUSER alice on >p1pp0 ~cached:* +get
OK
```

이제 사용자는 무언가를 할 수 있지만 다른 일은 거부됩니다.

```
> AUTH alice p1pp0
OK
> GET foo
(error) NOPERM this user has no permissions to access one of the keys used as arguments
> GET cached:1234
(nil)
> SET cached:1234 zap
(error) NOPERM this user has no permissions to run the 'set' command
```

예상대로 동작하고 있습니다. 사용자 alice의 구성을 검사하려면(사용자 이름은
대소문자를 구분한다는 점을 기억하세요), 컴퓨터가 읽기에 더 적합하도록 설계된
[`ACL LIST`](https://redis.io/docs/latest/commands/acl-list/)의 대안을 사용할 수 있으며, [`ACL GETUSER`](https://redis.io/docs/latest/commands/acl-getuser/)는
사람이 읽기에 더 좋습니다.

```
> ACL GETUSER alice
1) "flags"
2) 1) "on"
3) "passwords"
4) 1) "2d9c75..."
5) "commands"
6) "-@all +get"
7) "keys"
8) "~cached:*"
9) "channels"
10) ""
11) "selectors"
12) (empty array)
```

[`ACL GETUSER`](https://redis.io/docs/latest/commands/acl-getuser/)는 더 파싱하기 쉬운 형태로 사용자를 설명하는 필드-값 배열을 반환합니다. 출력에는 플래그 집합, 키 패턴 목록, 비밀번호 등이 포함됩니다. RESP3을 사용하면 맵 응답으로 반환되므로 출력이 더 읽기 쉬울 것입니다.

```
> ACL GETUSER alice
1# "flags" => 1~ "on"
2# "passwords" => 1) "2d9c75273d72b32df726fb545c8a4edc719f0a95a6fd993950b10c474ad9c927"
3# "commands" => "-@all +get"
4# "keys" => "~cached:*"
5# "channels" => ""
6# "selectors" => (empty array)
```

*참고: 지금부터는 Redis 기본 프로토콜인 버전 2를 계속 사용합니다*

(alice는 [`ACL`](https://redis.io/docs/latest/commands/acl/) 명령을 실행할 수 없으므로 다른 사용자에서) 또 다른 [`ACL SETUSER`](https://redis.io/docs/latest/commands/acl-setuser/) 명령을 사용하여 사용자에게 여러 패턴을 추가할 수 있습니다.

```
> ACL SETUSER alice ~objects:* ~items:* ~public:*
OK
> ACL LIST
1) "user alice on #2d9c75... ~cached:* ~objects:* ~items:* ~public:* resetchannels -@all +get"
2) "user default on nopass ~* &* +@all"
```

이제 메모리에 있는 사용자 표현이 예상한 대로입니다.

## ACL SETUSER 여러 번 호출하기

[`ACL SETUSER`](https://redis.io/docs/latest/commands/acl-setuser/)를 여러 번 호출할 때 어떤 일이 일어나는지 이해하는
것이 매우 중요합니다. 반드시 알아야 할 것은 [`ACL SETUSER`](https://redis.io/docs/latest/commands/acl-setuser/)를 호출할
때마다 사용자가 재설정되는 것이 아니라, 기존 사용자에 ACL 규칙이 적용될
뿐이라는 점입니다. 사용자는 이전에 알려지지 않은 경우에만 재설정됩니다. 그
경우 ACL이 비어 있는 완전히 새로운 사용자가 생성됩니다. 이 사용자는 아무것도 할 수 없고, 금지되어 있고, 비밀번호가 없습니다. 이것이 안전을 위한 최선의 기본값입니다.

하지만 이후의 호출은 사용자를 점진적으로 수정할 뿐입니다. 예를 들어
다음 순서로 실행하면

```
> ACL SETUSER myuser +set
OK
> ACL SETUSER myuser +get
OK
```

myuser는 [`GET`](https://redis.io/docs/latest/commands/get/)과 [`SET`](https://redis.io/docs/latest/commands/set/)을 모두 호출할 수 있게 됩니다.

```
> ACL LIST
1) "user default on nopass ~* &* +@all"
2) "user myuser off resetchannels -@all +get +set"
```

## 명령 범주 {#command-categories}

모든 명령을 하나씩 지정하여 사용자 ACL을 설정하는 것은 매우 번거로우므로,
대신 다음과 같이 합니다.

```
> ACL SETUSER antirez on +@all -@dangerous >42a979... ~*
```

위의 명령은 모든 명령을 포함한 다음(`+@all`) Redis 명령 테이블에서 위험하다고 태그된 모든 명령을 제거합니다(`-@dangerous`).
명령 범주는 `+@all`을 제외하고 모듈 명령을 절대 포함하지 않는다는 점에 유의하세요.

특정 사용자에 `+@all`을 사용하면 모듈 시스템을 통해 로드된 명령을 포함하여 모든 명령을 해당 사용자가 사용할 수 있습니다. 하지만 `+@read`나 다른 범주를 사용하면 모듈 명령은 제외됩니다. Redis 내부
명령 테이블만 신뢰해야 하므로 이 개념은 기본적으로 중요합니다. 모듈은 위험한 것을
노출할 수 있으며, `+@all -...` 형태처럼 추가하기만 하는 ACL의 경우 의도하지 않은
것을 포함하지 않는다고 절대적으로 확신할 수 있어야 합니다.

다음은 명령 범주와 그 의미의 목록입니다.

- <a id="admin"></a>**admin** - 관리 명령. 일반 애플리케이션에는 절대 필요하지
    않습니다. [`REPLICAOF`](https://redis.io/docs/latest/commands/replicaof/), [`CONFIG`](https://redis.io/docs/latest/commands/config/), [`DEBUG`](https://redis.io/docs/latest/commands/debug/), [`SAVE`](https://redis.io/docs/latest/commands/save/), [`MONITOR`](https://redis.io/docs/latest/commands/monitor/), [`ACL`](https://redis.io/docs/latest/commands/acl/), [`SHUTDOWN`](https://redis.io/docs/latest/commands/shutdown/) 등이 포함됩니다.
- <a id="array"></a>**array** - 데이터 타입: 배열과 관련된 모든 명령.
- <a id="bitmap"></a>**bitmap** - 데이터 타입: 비트맵과 관련된 모든 명령.
- <a id="blocking"></a>**blocking** - 다른 명령으로 해제될 때까지 연결을 차단할 수
    있는 명령.
- <a id="bloom"></a>**bloom** - 데이터 타입: 블룸 필터와 관련된 모든 명령. <sup>[1](#cmd-note-1)</sup>
- <a id="cms"></a>**cms** - 데이터 타입: count-min sketch와 관련된 명령. <sup>[1](#cmd-note-1)</sup>
- <a id="connection"></a>**connection** - 해당 연결이나 다른 연결에 영향을 주는 명령.
    [`AUTH`](https://redis.io/docs/latest/commands/auth/), [`SELECT`](https://redis.io/docs/latest/commands/select/), [`COMMAND`](https://redis.io/docs/latest/commands/command/), [`CLIENT`](https://redis.io/docs/latest/commands/client/), [`ECHO`](https://redis.io/docs/latest/commands/echo/), [`PING`](https://redis.io/docs/latest/commands/ping/) 등이 포함됩니다.
- <a id="cuckoo"></a>**cuckoo** - 데이터 타입: 쿠쿠 필터와 관련된 모든 명령. <sup>[1](#cmd-note-1)</sup>
- <a id="dangerous"></a>**dangerous** - 잠재적으로 위험한 명령(여러 이유로 각각 주의해서
    고려해야 함). [`FLUSHALL`](https://redis.io/docs/latest/commands/flushall/), [`MIGRATE`](https://redis.io/docs/latest/commands/migrate/), [`RESTORE`](https://redis.io/docs/latest/commands/restore/), [`SORT`](https://redis.io/docs/latest/commands/sort/), [`KEYS`](https://redis.io/docs/latest/commands/keys/),
    [`CLIENT`](https://redis.io/docs/latest/commands/client/), [`DEBUG`](https://redis.io/docs/latest/commands/debug/), [`INFO`](https://redis.io/docs/latest/commands/info/), [`CONFIG`](https://redis.io/docs/latest/commands/config/), [`SAVE`](https://redis.io/docs/latest/commands/save/), [`REPLICAOF`](https://redis.io/docs/latest/commands/replicaof/) 등이 포함됩니다.
- <a id="fast"></a>**fast** - 빠른 O(1) 명령. 인수 수만큼 반복할 수 있지만 키의 요소 수만큼 반복하지는 않습니다.
- <a id="geo"></a>**geo** - 데이터 타입: 지리 공간 인덱스와 관련된 모든 명령.
- <a id="hash"></a>**hash** - 데이터 타입: 해시와 관련된 모든 명령.
- <a id="hyperloglog"></a>**hyperloglog** - 데이터 타입: hyperloglog와 관련된 모든 명령.
- <a id="json"></a>**json** - 데이터 타입: JSON과 관련된 모든 명령. <sup>[1](#cmd-note-1)</sup>
- <a id="keyspace"></a>**keyspace** - 타입과 관계없이 키, 데이터베이스 또는 그 메타데이터에서
    쓰거나 읽는 명령. [`DEL`](https://redis.io/docs/latest/commands/del/), [`RESTORE`](https://redis.io/docs/latest/commands/restore/), [`DUMP`](https://redis.io/docs/latest/commands/dump/), [`RENAME`](https://redis.io/docs/latest/commands/rename/), [`EXISTS`](https://redis.io/docs/latest/commands/exists/), [`DBSIZE`](https://redis.io/docs/latest/commands/dbsize/),
    [`KEYS`](https://redis.io/docs/latest/commands/keys/), [`SCAN`](https://redis.io/docs/latest/commands/scan/), [`EXPIRE`](https://redis.io/docs/latest/commands/expire/), [`TTL`](https://redis.io/docs/latest/commands/ttl/), [`FLUSHALL`](https://redis.io/docs/latest/commands/flushall/) 등이 포함됩니다. 키 공간, 키 또는
    메타데이터를 수정할 수 있는 명령에는 `write` 범주도 있습니다. 키 공간, 키 또는
    메타데이터를 읽기만 하는 명령에는 `read` 범주가 있습니다.
- <a id="list"></a>**list** - 데이터 타입: 리스트와 관련된 모든 명령.
- <a id="pubsub"></a>**pubsub** - pubsub과 관련된 모든 명령.
- <a id="read"></a>**read** - 키(값 또는 메타데이터)에서 읽는 명령. 키와 상호 작용하지 않는 명령에는 `read`도 `write`도 없다는 점에 유의하세요.
- <a id="scripting"></a>**scripting** - 스크립팅과 관련된 명령.
- <a id="search"></a>**search** - 검색과 관련된 모든 명령. 인덱스를 만들 때 정의된 키 접두사의 상위 집합에 접근할 수 있는 ACL 사용자만 인덱스를 만들거나, 수정하거나, 읽을 수 있습니다. 예를 들어 키 ACL 패턴 `h:*`가 있는 사용자는 접두사가 `h:*`나 `h:p*`인 키로 인덱스를 만들 수 있지만, 접두사가 `h*`, `k:*` 또는 `k*`인 키로는 만들 수 없습니다. 이러한 접두사에는 사용자가 접근할 수 없는 키가 포함될 수 있기 때문입니다. <sup>[1](#cmd-note-1)</sup>
- <a id="set"></a>**set** - 데이터 타입: 집합과 관련된 모든 명령.
- <a id="sortedset"></a>**sortedset** - 데이터 타입: 정렬된 집합과 관련된 모든 명령.
- <a id="slow"></a>**slow** - `fast`가 아닌 모든 명령.
- <a id="stream"></a>**stream** - 데이터 타입: 스트림과 관련된 모든 명령.
- <a id="string"></a>**string** - 데이터 타입: 문자열과 관련된 모든 명령.
- <a id="tdigest"></a>**tdigest** - 데이터 타입: t-digest와 관련된 모든 명령. <sup>[1](#cmd-note-1)</sup>
- <a id="timeseries"></a>**timeseries** - 데이터 타입: 시계열과 관련된 모든 명령. <sup>[1](#cmd-note-1)</sup>
- <a id="topk"></a>**topk** - 데이터 타입: top-k와 관련된 모든 명령. <sup>[1](#cmd-note-1)</sup>
- <a id="transaction"></a>**transaction** - [`WATCH`](https://redis.io/docs/latest/commands/watch/) / [`MULTI`](https://redis.io/docs/latest/commands/multi/) / [`EXEC`](https://redis.io/docs/latest/commands/exec/)와 관련된 명령.
- <a id="write"></a>**write** - 키(값 또는 메타데이터)에 쓰는 명령. 키와 상호 작용하지 않는 명령에는 `read`도 `write`도 없다는 점에 유의하세요.

1. <a name="cmd-note-1"></a> Redis 배포에 호환성을 깨는 변경을 일으킬 수 있는 이러한 명령 범주에 대한 자세한 내용은 [Redis 8 릴리스 노트](https://redis.io/docs/latest/operate/oss_and_stack/stack-with-enterprise/release-notes/redisce/redisos-8.0-release-notes/#potentially-breaking-changes-to-acls)를 참고하세요.

참고: Redis의 [`ACL CAT`](https://redis.io/docs/latest/commands/acl-cat/) 명령을 사용하여 모든 범주의 목록과 각 범주에 포함된 정확한 명령을 볼 수도 있습니다.
두 가지 형태로 사용할 수 있습니다.

```
ACL CAT -- Will just list all the categories available
ACL CAT <category-name> -- Will list all the commands inside the category
```

예제:

```
> ACL CAT
 1) "keyspace"
 2) "read"
 3) "write"
 4) "set"
 5) "sortedset"
 6) "list"
 7) "hash"
 8) "string"
 9) "bitmap"
10) "hyperloglog"
11) "geo"
12) "stream"
13) "pubsub"
14) "admin"
15) "fast"
16) "slow"
17) "blocking"
18) "dangerous"
19) "connection"
20) "transaction"
21) "scripting"
22) "json"
23) "search"
24) "tdigest"
25) "cms"
26) "bloom"
27) "cuckoo"
28) "topk"
29) "timeseries"
```

보시다시피 지금까지 29개의 서로 다른 범주가 있습니다. 이제 어떤 명령이
*geo* 범주에 속하는지 확인해 보겠습니다.

```
> ACL CAT geo
1) "geohash"
2) "georadius_ro"
3) "georadiusbymember"
4) "geopos"
5) "geoadd"
6) "georadiusbymember_ro"
7) "geodist"
8) "georadius"
9) "geosearch"
10) "geosearchstore"
```

명령은 여러 범주에 속할 수 있다는 점에 유의하세요. 예를 들어
`+@geo -@read` 같은 ACL 규칙을 사용하면 특정 geo 명령은 읽기 전용
명령이므로 제외됩니다.

## 하위 명령 허용/차단

Redis 7.0부터 하위 명령도 다른 명령과 마찬가지로 허용하거나 차단할 수
있습니다(명령과 하위 명령 사이에 구분자 `|`를 사용. 예: `+config|get` 또는
`-config|set`).

이는 DEBUG를 제외한 모든 명령에 해당합니다. 특정 DEBUG 하위 명령을
허용하거나 차단하려면 다음 절을 참고하세요.

## 차단된 명령의 첫 번째 인수 허용하기

**참고: 이 기능은 Redis 7.0부터 사용 중단되었으며 향후 제거될 수 있습니다.**

명령이나 하위 명령을 통째로 제외하거나 포함하는 기능만으로는 충분하지 않은 경우가 있습니다.
많은 배포에서는 모든 DB에 대해 [`SELECT`](https://redis.io/docs/latest/commands/select/)를 실행하는 기능을 제공하는 것은 달갑지 않지만
`SELECT 0`은 여전히 실행할 수 있기를 원할 수 있습니다.

이런 경우 다음과 같은 방법으로 사용자의 ACL을 변경할 수 있습니다.

```
ACL SETUSER myuser -select +select|0
```

먼저 [`SELECT`](https://redis.io/docs/latest/commands/select/) 명령을 제거한 다음 허용할 첫 번째 인수를
추가합니다. 첫 번째 인수는 추가만 할 수 있고 제외할 수 없으므로 **반대로 할 수는
없다**는 점에 유의하세요. 앞으로 새로운 첫 번째 인수가 추가될 수 있으므로, 어떤
사용자에게 유효한 첫 번째 인수를 모두 지정하는 것이
더 안전합니다.

또 다른 예제:

```
ACL SETUSER myuser -debug +debug|digest
```

첫 번째 인수 일치는 약간의 성능 저하를 더할 수 있지만, 합성 벤치마크로도 측정하기 어렵다는 점에 유의하세요. 추가
CPU 비용은 이러한 명령을 호출할 때만 발생하며 다른 명령을 호출할 때는
발생하지 않습니다.

7.0 이전의 Redis 버전에서 하위 명령을 허용하기 위해 이 메커니즘을 사용할 수
있습니다(위의 절 참고).

## +@all과 -@all 비교

이전 절에서 단일 명령을 추가하거나 제거하는 방식으로 명령 ACL을 정의할 수 있는
방법을 살펴보았습니다.

## 선택자 {#selectors}

Redis 7.0부터 Redis는 서로 독립적으로 평가되는 여러 규칙 집합을 추가하는 것을 지원합니다.
이러한 보조 권한 집합을 선택자라고 하며, 규칙 집합을 괄호로 감싸서 추가합니다.
명령을 실행하려면 루트 권한(괄호 밖에 정의된 규칙)이나 선택자(괄호 안에 정의된 규칙) 중 하나가 주어진 명령과 일치해야 합니다.
내부적으로는 루트 권한을 먼저 확인하고, 그다음 추가된 순서대로 선택자를 확인합니다.

예를 들어 ACL 규칙이 `+GET ~key1 (+SET ~key2)`인 사용자를 생각해 보세요.
이 사용자는 `GET key1`과 `SET key2 hello`를 실행할 수 있지만 `GET key2`나 `SET key1 world`는 실행할 수 없습니다.

사용자의 루트 권한과 달리 선택자는 추가한 후에 수정할 수 없습니다.
대신 추가된 모든 선택자를 제거하는 `clearselectors` 키워드로 선택자를 제거할 수 있습니다.
`clearselectors`는 루트 권한을 제거하지 않는다는 점에 유의하세요.

## 키 권한 {#key-permissions}

Redis 7.0부터 키 패턴을 사용하여 명령이 키를 다룰 수 있는 방식도 정의할 수 있습니다.
이는 키 권한을 정의하는 규칙을 통해 이루어집니다.
키 권한 규칙은 `%(<permission>)~<pattern>` 형태를 취합니다.
권한은 다음 키 권한에 매핑되는 개별 문자로 정의됩니다.

- W(쓰기): 키 안에 저장된 데이터를 업데이트하거나 삭제할 수 있습니다.
- R(읽기): 키에서 사용자가 제공한 데이터를 처리하거나, 복사하거나, 반환합니다. 크기 정보(예: [`STRLEN`](https://redis.io/docs/latest/commands/strlen/)), 타입 정보(예: [`TYPE`](https://redis.io/docs/latest/commands/type/)) 또는 컬렉션 안에 값이 존재하는지에 대한 정보(예: [`SISMEMBER`](https://redis.io/docs/latest/commands/sismember/)) 같은 메타데이터는 포함되지 않는다는 점에 유의하세요.

여러 문자를 지정하여 권한을 함께 구성할 수 있습니다.
권한을 'RW'로 지정하는 것은 전체 접근으로 간주되며 `~<pattern>`만 전달하는 것과 같습니다.

구체적인 예로 ACL 규칙이 `+@all ~app1:* (+@read ~app2:*)`인 사용자를 생각해 보세요.
이 사용자는 `app1:*`에 대한 전체 접근 권한과 `app2:*`에 대한 읽기 전용 접근 권한이 있습니다.
하지만 일부 명령은 한 키에서 데이터를 읽고, 어떤 변환을 수행하고, 다른 키에 저장하는 것을 지원합니다.
그러한 명령 중 하나가 소스 키의 데이터를 대상 키로 복사하는 [`COPY`](https://redis.io/docs/latest/commands/copy/) 명령입니다.
예제 ACL 규칙 집합은 루트 권한도 선택자도 명령과 완전히 일치하지 않으므로, `app2:user`의 데이터를 `app1:user`로 복사하는 요청을 처리할 수 없습니다.
하지만 키 선택자를 사용하면 이 요청을 처리할 수 있는 ACL 규칙 집합 `+@all ~app1:* %R~app2:*`를 정의할 수 있습니다.
첫 번째 패턴은 `app1:user`와, 두 번째 패턴은 `app2:user`와 일치할 수 있습니다.

명령에 어떤 유형의 권한이 필요한지는 [키 명세](../../../../develop/reference/key-specs.md#logical-operation-flags)를 통해 문서화되어 있습니다.
권한 유형은 키의 논리 작업 플래그에 기반합니다.
insert, update, delete 플래그는 쓰기 키 권한에 매핑됩니다.
access 플래그는 읽기 키 권한에 매핑됩니다.
[`EXISTS`](https://redis.io/docs/latest/commands/exists/)처럼 키에 논리 작업 플래그가 없으면, 사용자가 명령을 실행하려면 여전히 키 읽기 권한이나 키 쓰기 권한이 필요합니다.

참고: 명령을 실행하는 데 읽기 권한이 필요한지 평가할 때 사용자 데이터에 접근하는 부채널은 무시됩니다.
즉 수정된 키에 대한 메타데이터를 반환하는 일부 쓰기 명령은 실행하는 데 키의 쓰기 권한만 필요합니다.
예를 들어 다음 두 명령을 생각해 보세요.

- `LPUSH key1 data`: "key1"을 수정하지만 푸시 후 리스트의 크기라는 메타데이터만 반환하므로, 실행하는 데 "key1"의 쓰기 권한만 필요합니다.
- `LPOP key2`: "key2"를 수정하지만 리스트의 가장 왼쪽 항목이라는 데이터도 반환하므로, 실행하는 데 "key2"의 읽기 권한과 쓰기 권한이 모두 필요합니다.

애플리케이션이 부채널을 포함하여 키에서 데이터에 접근하지 못하게 해야 한다면, 키에 대한 접근 권한을 전혀 제공하지 않는 것이 좋습니다.

!!! note "참고"

    키 패턴은 명령의 인수에 지정된 특정 키에 대해 동작하는 명령만 제한합니다. 전체 데이터베이스나 전체 키 공간에 대해 동작하여 키 인수를 받지 않는 명령은 키 패턴으로 제한되지 않습니다. 이러한 명령은 명령 및 [범주](#command-categories) 규칙으로만 관리됩니다.

여기에는 [`FLUSHALL`](https://redis.io/docs/latest/commands/flushall/), [`FLUSHDB`](https://redis.io/docs/latest/commands/flushdb/), [`SWAPDB`](https://redis.io/docs/latest/commands/swapdb/)처럼 사용자의 키 패턴을 벗어나는 데이터를 파괴하거나 교체할 수 있는 명령이 포함됩니다.

예를 들어 `~tenant1:* +@all`로 정의된 사용자는 키 패턴이 `tenant1:*`와만 일치하더라도 여전히 `FLUSHALL`을 실행하여 데이터베이스의 모든 키를 삭제할 수 있습니다. 이를 방지하려면 이러한 명령을 명시적으로 제거하세요.

```
> ACL SETUSER tenant1 on >strong-password ~tenant1:* +@all -flushall -flushdb -swapdb
```

## 비밀번호가 내부적으로 저장되는 방식

Redis는 내부적으로 SHA256으로 해시한 비밀번호를 저장합니다. 비밀번호를 설정하고
[`ACL LIST`](https://redis.io/docs/latest/commands/acl-list/)나 [`ACL GETUSER`](https://redis.io/docs/latest/commands/acl-getuser/)의 출력을 확인하면 의사 난수처럼
보이는 긴 16진수 문자열이 표시됩니다. 이전 예제에서는 간결하게 하기 위해 긴
16진수 문자열을 잘랐으므로, 다음에 예를 보여 드립니다.

```
> ACL GETUSER default
1) "flags"
2) 1) "on"
3) "passwords"
4) 1) "2d9c75273d72b32df726fb545c8a4edc719f0a95a6fd993950b10c474ad9c927"
5) "commands"
6) "+@all"
7) "keys"
8) "~*"
9) "channels"
10) "&*"
11) "selectors"
12) (empty array)
```

SHA256을 사용하면 비밀번호를 평문으로 저장하지 않으면서도 매우 빠른
[`AUTH`](https://redis.io/docs/latest/commands/auth/) 명령을 사용할 수 있습니다. 이는 Redis의 매우 중요한 기능이며
클라이언트가 Redis에 기대하는 것과도 일치합니다.

하지만 ACL *비밀번호*는 사실 비밀번호가 아닙니다. 이 비밀번호는 사람이 사용하는
인증 토큰이 아니므로, 서버와 클라이언트 사이의 공유
비밀입니다. 예를 들어 다음과 같습니다.

- 길이 제한이 없으며, 비밀번호는 어떤 클라이언트 소프트웨어에 기억될 뿐입니다. 이 맥락에서는 비밀번호를 기억해야 하는 사람이 없습니다.
- ACL 비밀번호는 다른 것을 보호하지 않습니다. 예를 들어 어떤 이메일 계정의 비밀번호가 되는 일은 절대 없습니다.
- 주어진 서버의 Redis 명령에 대한 전체 접근 권한이 있거나 시스템 자체를 손상시켜 해시된 비밀번호 자체에 접근할 수 있다면, 비밀번호가 보호하고 있는 것, 즉 Redis 인스턴스의 안정성과 그 안에 있는 데이터에 이미 접근할 수 있는 경우가 많습니다.

이런 이유로 시간과 공간을 사용하여 비밀번호 크래킹을 어렵게 만드는 알고리즘을
사용하기 위해 비밀번호 인증을 느리게 하는 것은 매우 좋지 않은 선택입니다. 대신
해시를 가지고 있더라도 사전 공격이나 무차별 대입 공격으로 아무도 크래킹할 수
없도록 강력한 비밀번호를 생성할 것을 제안합니다. 그렇게 하기 위해 시스템의
암호학적 의사 난수 생성기를 사용하여 비밀번호를 생성하는 특수 ACL 명령
[`ACL GENPASS`](https://redis.io/docs/latest/commands/acl-genpass/)가 있습니다.

```
> ACL GENPASS
"dd721260bfe1b3d9601e7fbab36de6d04e2e67b0ef1c53de59d45950db0dd3cc"
```

이 명령은 32바이트(256비트) 의사 난수 문자열을 64바이트 영숫자 문자열로 변환하여
출력합니다. 이는 공격을 피할 만큼 충분히 길고, 관리하고, 잘라 붙이고, 저장하기
쉬울 만큼 충분히 짧습니다. Redis 비밀번호를 생성하려면 이 명령을 사용해야
합니다.

## 외부 ACL 파일 사용하기

Redis 구성 안에 사용자를 저장하는 방법은 두 가지입니다.

1. `redis.conf` 파일 안에 사용자를 직접 지정할 수 있습니다.
2. 외부 ACL 파일을 지정할 수 있습니다.

두 방법은 *서로 호환되지 않으므로* Redis는 둘 중 하나를 사용하도록 요구합니다.
`redis.conf` 안에 사용자를 지정하는 것은 단순한 사용 사례에 적합합니다. 복잡한
환경에서 정의할 사용자가 여러 명이면 대신 ACL 파일을 사용할 것을 권장합니다.

`redis.conf` 안과 외부 ACL 파일에서 사용하는 형식은 정확히 같으므로 한쪽에서
다른 쪽으로 전환하는 것은 간단하며, 형식은
다음과 같습니다.

```
user <username> ... acl rules ...
```

예를 들면 다음과 같습니다.

```
user worker +@list +@connection ~jobs:* on >ffa9203c493aa99
```

외부 ACL 파일을 사용하려면 다음과 같이 `aclfile`이라는 구성 지시어를
지정해야 합니다.

```
aclfile /etc/redis/users.acl
```

`redis.conf` 파일 안에 몇 명의 사용자만 직접 지정하는 경우, [`CONFIG REWRITE`](https://redis.io/docs/latest/commands/config-rewrite/)를
사용하여 파일을 다시 써서 새 사용자 구성을 파일 안에
저장할 수 있습니다.

하지만 외부 ACL 파일이 더 강력합니다. 다음과 같은 일을 할 수 있습니다.

- ACL 파일을 수동으로 수정했고 Redis가 새 구성을 다시 로드하게 하려면 [`ACL LOAD`](https://redis.io/docs/latest/commands/acl-load/)를 사용합니다. 이 명령은 *모든 사용자가 올바르게 지정된 경우에만* 파일을 로드할 수 있다는 점에 유의하세요. 그렇지 않으면 사용자에게 오류가 보고되고 이전 구성이 계속 유효합니다.
- 현재 ACL 구성을 ACL 파일에 저장하려면 [`ACL SAVE`](https://redis.io/docs/latest/commands/acl-save/)를 사용합니다.

[`CONFIG REWRITE`](https://redis.io/docs/latest/commands/config-rewrite/)는 [`ACL SAVE`](https://redis.io/docs/latest/commands/acl-save/)를 함께 실행하지 않는다는 점에 유의하세요. ACL
파일을 사용하면 구성과 ACL이 별도로 처리됩니다.

Redis 8.8부터 `ACL LOAD` 명령은 `#` 문자로 시작하는 주석 줄을 허용합니다. 이러한 주석 줄은 ACL 파일을 로드할 때 제거되며 `ACL LOAD`/`ACL SAVE` 명령을 거치면 유지되지 않습니다.

## Sentinel과 복제본을 위한 ACL 규칙

Redis 복제본과 Redis Sentinel 인스턴스에 Redis 인스턴스에 대한 전체 접근 권한을
제공하고 싶지 않은 경우, 모든 것이 올바르게 동작하려면 다음 명령 집합을
허용해야 합니다.

Sentinel의 경우 마스터 인스턴스와 복제본 인스턴스 모두에서 사용자가 다음 명령에 접근할 수 있게 하세요.

- AUTH, CLIENT, SUBSCRIBE, SCRIPT, PUBLISH, PING, INFO, MULTI, SLAVEOF, CONFIG, CLIENT, EXEC.

Sentinel은 데이터베이스의 어떤 키에도 접근할 필요가 없지만 Pub/Sub을 사용하므로, ACL 규칙은 다음과 같습니다(참고: [`AUTH`](https://redis.io/docs/latest/commands/auth/)는 항상 허용되므로 필요하지 않습니다).

```
ACL SETUSER sentinel-user on >somepassword resetchannels &__sentinel__:hello +multi +slaveof +ping +exec +subscribe +config|rewrite +role +publish +info +client|setname +client|kill +script|kill
```

Redis 복제본의 경우 마스터 인스턴스에서 다음 명령을 허용해야 합니다.

- PSYNC, REPLCONF, PING

키에는 접근할 필요가 없으므로 다음 규칙으로 표현됩니다.

```
ACL setuser replica-user on >somepassword +psync +replconf +ping
```

마스터가 어떤 명령 집합을 실행할 수 있도록 복제본을 구성할 필요는 없다는 점에 유의하세요. 복제본의 관점에서 마스터는 항상 루트 사용자로 인증됩니다.
