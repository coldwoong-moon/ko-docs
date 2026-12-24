<!-- 원문: https://git-scm.com/docs/git-fetch-pack | Git 레퍼런스 2.98.0 | 라이선스: GPL-2.0 | 번역 상태: 완료 -->

# git-fetch-pack(1)

## 이름

git-fetch-pack - 다른 저장소에서 누락된 객체 받기

## 개요

```text
git fetch-pack [--all] [--quiet|-q] [--keep|-k] [--thin] [--include-tag]
        [--upload-pack=<git-upload-pack>]
        [--depth=<n>] [--no-progress]
        [-v] <repository> [<refs>…]
```

## 설명

보통은 이 명령 대신 이 명령의 상위 수준 래퍼인 *git fetch*를 사용하는 것이 좋습니다.

원격일 수도 있는 저장소에서 *git-upload-pack*을 호출하여, 지정한 헤드를 업데이트하기 위해 이 저장소에 없는 객체를 보내 달라고 요청합니다. 로컬에 있는 커밋의 목록은 로컬 refs/ 계층을 검사하여 알아내며, 상대편에서 실행 중인 *git-upload-pack*에 보냅니다.

로컬 쪽에 공통 조상 커밋이 없으면, 이 명령은 요청한 참조를 완성하는 데 필요한 모든 것을 원격 쪽에서 다운로드하는 방식으로 동작합니다.

## 옵션

`--all`

:   모든 원격 참조를 페치합니다.

`--stdin`

:   표준 입력에서 한 줄에 하나씩 참조 목록을 받습니다. 이 옵션과 함께 명령줄에도 참조를 지정하면, 표준 입력의 참조는 명령줄의 참조 다음에 처리됩니다.

    이 옵션과 함께 `--stateless-rpc`를 지정하면 참조 목록은 패킷 형식(pkt-line)이어야 합니다. 각 참조는 별도의 패킷에 있어야 하고, 목록은 플러시 패킷으로 끝나야 합니다.

`-q`
`--quiet`

:   *git unpack-objects*에 `-q` 플래그를 전달합니다. 클론 과정의 출력이 덜 상세해집니다.

`-k`
`--keep`

:   받은 데이터에 *git unpack-objects*를 호출하지 않고, 대신 단일 팩 파일을 만들어 객체 데이터베이스에 저장합니다. 두 번 제공하면 팩을 잠가 다시 팩으로 묶이지 않게 합니다.

`--thin`

:   네트워크 트래픽을 줄이기 위해, 팩에 포함되지 않은 객체를 기준으로 한 델타 형태로 객체를 기록하는 "얇은(thin)" 팩을 페치합니다.

`--include-tag`

:   원격 쪽에서 지원하면, 주석 태그가 참조하는 객체를 다운로드할 때 태그 객체도 다른 객체와 같은 연결로 다운로드합니다. 그렇지 않은 경우 이 옵션으로 사용할 수 있게 된 태그는 호출자가 판단해야 합니다.

`--upload-pack=<git-upload-pack>`

:   원격 쪽의 $PATH에서 *git-upload-pack*을 찾을 수 없을 때 이 옵션을 사용하여 그 경로를 지정합니다. sshd 설치본은 로그인 셸용 사용자 환경 설정 스크립트(예: .bash_profile)를 무시하므로, 개인적으로 설치한 git을 시스템 기본 $PATH에서 찾지 못할 수 있습니다. 제안되는 또 다른 우회 방법은 ".bashrc"에서 $PATH를 설정하는 것이지만, 이 플래그는 .bashrc 파일을 가볍게 유지하여(대부분의 설정을 .bash_profile에서 함) 비대화형 셸의 오버헤드를 치르지 않으려는 사람을 위한 것입니다.

`--exec=<git-upload-pack>`

:   --upload-pack=&lt;git-upload-pack&gt;와 같습니다.

`--depth=<n>`

:   페치를 길이가 n 이하인 조상 체인으로 제한합니다. *git-upload-pack*은 특수한 깊이 2147483647을, 그만큼 긴 조상 체인이 있더라도 무한대로 취급합니다.

`--shallow-since=<date>`

:   &lt;date&gt; 이후의 도달 가능한 모든 커밋을 포함하도록 얕은 저장소의 이력을 깊게 하거나 짧게 합니다.

`--shallow-exclude=<ref>`

:   지정한 원격 브랜치나 태그에서 도달 가능한 커밋을 제외하도록 얕은 저장소의 이력을 깊게 하거나 짧게 합니다. 이 옵션은 여러 번 지정할 수 있습니다.

`--deepen-relative`

:   인수 --depth가 각 원격 브랜치 이력의 끝이 아니라 현재의 얕은 경계로부터의 커밋 수를 지정하게 합니다.

`--refetch`

:   일치하는 모든 객체를 페치하기 위해 서버와의 커밋 협상을 건너뜁니다. 새 부분 클론(partial clone) 블롭/트리 필터를 다시 적용하는 데 사용하세요.

`--no-progress`

:   진행 상황을 표시하지 않습니다.

`--check-self-contained-and-connected`

:   받은 팩이 자체 완결적이고 연결되어 있으면 "connectivity-ok"를 출력합니다.

`-v`

:   상세하게 실행합니다.

`<repository>`

:   원격 저장소의 URL입니다.

`<refs>…`

:   업데이트의 출처가 될 원격 헤드입니다. $GIT_DIR을 기준으로 합니다(예: "HEAD", "refs/heads/master"). 지정하지 않으면 원격 쪽에 있는 모든 헤드로부터 업데이트합니다.

    원격에서 `uploadpack.allowTipSHA1InWant`, `uploadpack.allowReachableSHA1InWant`, `uploadpack.allowAnySHA1InWant` 옵션을 활성화했으면, 대신 원격에 있는 40자리 16진수 sha1을 지정할 수도 있습니다.

## 함께 보기

[git-fetch(1)](git-fetch.md)

## GIT

[git(1)](git.md) 모음의 일부입니다.
