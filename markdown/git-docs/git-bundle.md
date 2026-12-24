<!-- 원문: https://git-scm.com/docs/git-bundle | Git 레퍼런스 2.98.0 | 라이선스: GPL-2.0 | 번역 상태: 완료 -->

# git-bundle(1)

## 이름

git-bundle - 아카이브로 객체와 참조 옮기기

## 개요

```text
git bundle create [-q | --quiet | --progress]
                    [--version=<version>] <file> <git-rev-list-args>
git bundle verify [-q | --quiet] <file>
git bundle list-heads <file> [<refname>…]
git bundle unbundle [--progress] <file> [<refname>…]
```

## 설명

"번들" 파일을 만들고, 풀고, 다룹니다. 번들은 네트워크 연결의 반대편에 활성 "서버"가 없는 상태에서 Git 객체를 "오프라인"으로 전송하는 데 사용됩니다.

번들은 저장소의 증분 백업과 전체 백업을 만드는 데 사용할 수 있으며("예제"의 "전체 백업" 예제 참고), 한 저장소의 참조 상태를 다른 저장소로 전달하는 데도 사용할 수 있습니다(두 번째 예제 참고).

`ssh://`나 `https://` 같은 프로토콜을 통해 페치하거나 그 밖의 방식으로 "읽는" Git 명령은 번들 파일에도 동작할 수 있습니다. 번들에서 [git-clone(1)](git-clone.md)으로 새 저장소를 클론하고, [git-fetch(1)](git-fetch.md)를 사용하여 번들에서 페치하고, [git-ls-remote(1)](git-ls-remote.md)로 번들에 포함된 참조를 나열할 수 있습니다. 이에 상응하는 "쓰기" 지원은 없습니다. 즉, 번들로의 *git push*는 지원되지 않습니다.

## 번들 형식

번들은 번들에 어떤 참조가 포함되어 있는지 나타내는 헤더가 있는 `.pack` 파일([git-pack-objects(1)](git-pack-objects.md) 참고)입니다.

팩 아카이브 형식 자체와 마찬가지로 번들은 자체 완결형일 수도 있고, 제외 항목을 사용하여 만들 수도 있습니다. 아래의 ["객체 전제 조건"](#OBJECT_PREREQUISITES) 절을 참고하세요.

리비전 제외를 사용하여 만든 번들은 [git-pack-objects(1)](git-pack-objects.md)의 `--thin` 옵션을 사용하여 만든 "얇은 팩(thin pack)"이며, [git-index-pack(1)](git-index-pack.md)의 `--fix-thin` 옵션을 사용하여 풉니다.

리비전 제외를 사용할 때 "두꺼운 팩(thick pack)"을 만드는 옵션은 없으며, 사용자는 그 차이에 신경 쓸 필요가 없습니다. "얇은 팩"을 사용하면 제외를 사용하여 만든 번들의 크기가 더 작아집니다. 내부적으로 "얇다"는 점은 단지 흥미로운 사실이자 다른 문서를 위한 참고로 여기에 적어 둔 것입니다.

자세한 내용은 [gitformat-bundle(5)](gitformat-bundle.md)를 참고하고, 더 자세한 내용은 [gitformat-pack(5)](gitformat-pack.md)의 "얇은 팩" 논의를 참고하세요.

## 옵션

create [options] &lt;file&gt; &lt;git-rev-list-args&gt;

:   *file*이라는 이름의 번들을 만드는 데 사용합니다. 번들 내용을 정의하는 `<git-rev-list-args>` 인수가 필요합니다. *options*에는 *git bundle create* 하위 명령에 특정한 옵션이 들어갑니다. *file*이 `-`이면 번들을 표준 출력에 씁니다.

verify &lt;file&gt;

:   번들 파일이 유효하고 현재 저장소에 깔끔하게 적용되는지 확인하는 데 사용합니다. 여기에는 번들 형식 자체에 대한 검사뿐 아니라 전제 조건 커밋이 현재 저장소에 존재하고 완전히 연결되어 있는지에 대한 검사도 포함됩니다. 그런 다음 *git bundle*은 누락된 커밋이 있으면 그 목록을 출력합니다. 마지막으로 "객체 필터" 같은 추가 기능(capability)에 관한 정보를 출력합니다. 자세한 내용은 [gitformat-bundle(5)](gitformat-bundle.md)의 "기능"을 참고하세요. 종료 코드는 성공하면 0이지만 번들 파일이 유효하지 않으면 0이 아닙니다. *file*이 `-`이면 번들을 표준 입력에서 읽습니다.

list-heads &lt;file&gt;

:   번들에 정의된 참조를 나열합니다. 뒤에 참조 목록이 오면 주어진 것과 일치하는 참조만 출력합니다. *file*이 `-`이면 번들을 표준 입력에서 읽습니다.

unbundle &lt;file&gt;

:   번들의 객체를 *git index-pack*에 전달하여 저장소에 저장한 다음, 정의된 모든 참조의 이름을 출력합니다. 참조 목록이 주어지면 목록에 있는 것과 일치하는 참조만 출력합니다. 이 명령은 사실 저수준 명령으로, *git fetch*에서만 호출하도록 만들어졌습니다. *file*이 `-`이면 번들을 표준 입력에서 읽습니다.

`<git-rev-list-args>`

:   *git rev-parse*와 *git rev-list*가 받아들일 수 있고 이름 있는 참조를 포함하는(아래의 [참조 지정하기](#SPECIFYING_REFERENCES) 참고) 인수 목록으로, 전송할 특정 객체와 참조를 지정합니다. 예를 들어 `master~10..master`는 현재 master 참조를 그 10번째 조상 커밋 이후 추가된 모든 객체와 함께 패키징합니다. 패키징할 수 있는 참조와 객체의 수에는 명시적인 제한이 없습니다.

[&lt;refname&gt;…]

:   사용 가능한 것으로 보고되는 참조를 제한하는 데 사용되는 참조 목록입니다. 이는 주로 *git fetch*에 쓰이는데, *git fetch*는 팩에 있는 모든 것이 아니라 요청한 참조만 받을 것으로 기대합니다(이 경우 *git bundle*은 *git fetch-pack*처럼 동작합니다).

`--progress`

:   -q를 지정하지 않으면, 표준 오류 스트림이 터미널에 연결되어 있을 때 기본적으로 진행 상태가 표준 오류 스트림에 보고됩니다. 이 플래그는 표준 오류 스트림이 터미널로 향하지 않더라도 진행 상태를 강제로 표시합니다.

`--version=<version>`

:   번들 버전을 지정합니다. 버전 2는 더 오래된 형식으로 SHA-1 저장소에서만 사용할 수 있습니다. 더 새로운 버전 3에는 확장을 허용하는 기능(capability)이 포함되어 있습니다. 기본값은 사용 중인 해시 알고리즘을 기준으로 지원되는 가장 오래된 형식입니다.

`-q`
`--quiet`

:   이 플래그는 명령이 진행 상황을 표준 오류 스트림에 보고하지 않게 합니다.

## 참조 지정하기 {#SPECIFYING_REFERENCES}

번들에 패키징하려면 리비전에 참조 이름이 함께 있어야 합니다. 또는 `--all`을 사용하여 모든 참조를 패키징할 수 있습니다.

둘 이상의 참조를 패키징할 수 있고, 둘 이상의 전제 조건 객체 집합을 지정할 수 있습니다. 패키징되는 객체는 전제 조건의 합집합에 포함되지 않은 객체입니다.

*git bundle create* 명령은 `git rev-parse --abbrev-ref=loose`와 같은 규칙을 사용하여 참조 이름을 해석합니다. 각 전제 조건은 명시적으로(예: `^master~10`) 또는 암시적으로(예: `master~10..master`, `--since=10.days.ago master`) 지정할 수 있습니다.

다음의 간단한 경우는 모두 괜찮습니다("master"와 "next" 브랜치가 있다고 가정).

```text
$ git bundle create master.bundle master
$ echo master | git bundle create master.bundle --stdin
$ git bundle create master-and-next.bundle master next
$ (echo master; echo next) | git bundle create master-and-next.bundle --stdin
```

다음도 마찬가지로 괜찮습니다(같은 내용에서 `--stdin`을 생략한 예제도 마찬가지입니다).

```text
$ git bundle create recent-master.bundle master~10..master
$ git bundle create recent-updates.bundle master~10..master next~5..next
```

우변을 참조로 해석할 수 없는 리비전 이름이나 범위는 허용되지 않습니다.

```text
$ git bundle create HEAD.bundle $(git rev-parse HEAD)
fatal: Refusing to create empty bundle.
$ git bundle create master-yesterday.bundle master~10..master~5
fatal: Refusing to create empty bundle.
```

## 객체 전제 조건 {#OBJECT_PREREQUISITES}

번들을 만들 때는 공통 이력이 없는 저장소에서도 풀 수 있는 자체 완결형 번들을 만들 수 있을 뿐 아니라, 부정 리비전을 제공하여 이력의 앞부분에 필요한 객체를 제외할 수도 있습니다.

`new` 같은 리비전을 `git bundle create`에 전달하면 리비전 `new`에서 도달 가능한 모든 객체를 포함하는 번들 파일이 만들어집니다. 이 번들은 어떤 저장소에서든 풀어서 리비전 `new`에 이르는 전체 이력을 얻을 수 있습니다.

```text
$ git bundle create full.bundle new
```

`old..new` 같은 리비전 범위는, 번들을 "풀" 수 있으려면 리비전 `old`(및 그것에서 도달 가능한 모든 객체)가 존재해야 하는 번들 파일을 만들어 냅니다.

```text
$ git bundle create full.bundle old..new
```

전제 조건이 없는 자체 완결형 번들(즉, `old..new`가 아닌 `new`)은 어디에든, 심지어 빈 저장소에도 풀 수 있고, 거기서 클론할 수도 있습니다.

신중을 기하는 쪽으로 가서 번들 파일에 대상에 이미 있는 객체가 포함되어도 괜찮습니다. 이러한 객체는 대상에서 풀 때 무시되기 때문입니다.

원본 저장소에서 직접 클론할 때 얻는 것과 같은 참조 집합을 제공하려면 `<git-rev-list-args>`에 `--branches --tags`를 사용하세요.

*git bundle verify* 명령을 사용하여 받는 쪽 저장소에 번들에 필요한 전제 조건 커밋이 있는지 확인할 수 있습니다.

## 예제

두 가지 경우를 살펴보겠습니다.

1. 저장소의 전체 백업 만들기
2. 두 컴퓨터가 직접 연결되어 있지 않을 때 저장소의 이력을 다른 컴퓨터로 전송하기

먼저 저장소의 전체 백업을 생각해 봅시다. 다음 명령은 모든 참조가 번들에 포함된다는 의미에서 저장소의 전체 백업을 만듭니다.

```text
$ git bundle create backup.bundle --all
```

하지만 이는 참조에만 해당한다는 점에 다시 유의하세요. 즉, 참조와 그 참조에서 도달 가능한 커밋만 포함됩니다. 인덱스, 작업 트리, 스태시의 내용, 저장소별 구성, 훅 등 다른 로컬 상태는 포함되지 않습니다.

나중에 예를 들어 [git-clone(1)](git-clone.md)을 사용하여 그 저장소를 복구할 수 있습니다.

```text
$ git clone backup.bundle <new directory>
```

다음 예제에서는 컴퓨터 A의 저장소 R1에서 컴퓨터 B의 다른 저장소 R2로 이력을 전송하려 한다고 가정합니다. 어떤 이유로든 A와 B 사이의 직접 연결은 허용되지 않지만, 어떤 방법(CD, 이메일 등)으로 A에서 B로 데이터를 옮길 수 있습니다. R1의 master 브랜치에서 이루어진 개발 내용으로 R2를 업데이트하려고 합니다.

과정을 시작하기 위해 먼저 전제 조건이 없는 번들을 만들 수 있습니다. 나중에 증분 번들로 다른 저장소를 쉽게 업데이트할 수 있도록, 마지막으로 처리한 커밋이 무엇인지 기억하는 데 태그를 사용할 수 있습니다.

```text
machineA$ cd R1
machineA$ git bundle create file.bundle master
machineA$ git tag -f lastR2bundle master
```

그런 다음 file.bundle을 대상 컴퓨터 B로 전송합니다. 이 번들은 풀기 위해 기존 객체가 필요하지 않으므로, 번들에서 클론하여 컴퓨터 B에 새 저장소를 만들 수 있습니다.

```text
machineB$ git clone -b master /home/me/tmp/file.bundle R2
```

이렇게 하면 결과 저장소에 번들에서 페치하고 풀할 수 있는 "origin"이라는 원격 저장소가 정의됩니다. R2의 $GIT_DIR/config 파일에는 다음과 같은 항목이 있습니다.

```text
[remote "origin"]
    url = /home/me/tmp/file.bundle
    fetch = refs/heads/*:refs/remotes/origin/*
```

결과로 만들어진 mine.git 저장소를 업데이트하려면 /home/me/tmp/file.bundle에 저장된 번들을 증분 업데이트로 교체한 후 페치하거나 풀하면 됩니다.

원래 저장소에서 작업을 더 한 후 다른 저장소를 업데이트하기 위한 증분 번들을 만들 수 있습니다.

```text
machineA$ cd R1
machineA$ git bundle create file.bundle lastR2bundle..master
machineA$ git tag -f lastR2bundle master
```

그런 다음 번들을 다른 컴퓨터로 전송하여 /home/me/tmp/file.bundle을 교체하고 거기서 풀합니다.

```text
machineB$ cd R2
machineB$ git pull
```

받는 쪽 저장소가 어느 커밋까지 필요한 객체를 가지고 있어야 하는지 안다면, 그 정보를 사용하여 전제 조건을 지정하고 결과 번들에 들어가는 리비전과 객체를 제한하는 기준점을 줄 수 있습니다. 앞의 예제에서는 이 목적으로 lastR2bundle 태그를 사용했지만, [git-log(1)](git-log.md) 명령에 줄 수 있는 다른 어떤 옵션이든 사용할 수 있습니다. 다음은 추가 예제입니다.

양쪽에 모두 있는 태그를 사용할 수 있습니다.

```text
$ git bundle create mybundle v1.0.0..master
```

시간을 기준으로 한 전제 조건을 사용할 수 있습니다.

```text
$ git bundle create mybundle --since=10.days master
```

커밋 수를 사용할 수 있습니다.

```text
$ git bundle create mybundle -10 master
```

`git-bundle verify`를 실행하여 전제 조건을 두고 만든 번들을 풀 수 있는지 확인할 수 있습니다.

```text
$ git bundle verify mybundle
```

이 명령은 번들을 풀기 위해 어떤 커밋이 있어야 하는지 나열하며, 그 커밋이 없으면 오류를 냅니다.

받는 쪽 저장소의 관점에서 번들은 페치하거나 풀하는 일반 저장소와 똑같습니다. 예를 들어 페치할 때 참조를 매핑할 수 있습니다.

```text
$ git fetch mybundle master:localRef
```

어떤 참조를 제공하는지도 볼 수 있습니다.

```text
$ git ls-remote mybundle
```

## 논의

저장소의 전체 백업을 만드는 단순한 방법은 `cp -r <repo> <destination>` 같은 것을 사용하는 것입니다. 복사 작업 중에 저장소에 쓰기가 이루어질 수 있으므로 이 방법은 권장하지 않습니다. 그 결과 `<destination>`에 있는 일부 파일이 손상될 수 있습니다.

그래서 저장소 백업을 만들 때는 이 명령이나 예를 들어 [git-clone(1)](git-clone.md) 같은 Git 도구를 사용하는 것이 좋습니다. 하지만 이러한 도구는 참조와 커밋 이외의 상태를 백업하는 데는 도움이 되지 않는다는 점을 기억하세요. 다시 말해 인덱스, 작업 트리, 스태시의 내용, 저장소별 구성, 훅 등을 백업하는 데는 도움이 되지 않습니다.

시스템 간 파일 동기화와 관련된 문제에 대한 논의는 [gitfaq(7)](gitfaq.md)의 "전송" 절도 참고하세요.

## 파일 형식

[gitformat-bundle(5)](gitformat-bundle.md)를 참고하세요.

## GIT

[git(1)](git.md) 모음의 일부입니다.
