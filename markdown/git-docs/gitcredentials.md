<!-- 원문: https://git-scm.com/docs/gitcredentials | Git 레퍼런스 2.98.0 | 라이선스: GPL-2.0 | 번역 상태: 완료 -->

# gitcredentials(7)

## 이름

gitcredentials - Git에 사용자 이름과 비밀번호 제공하기

## 개요

```text
git config credential.https://example.com.username myusername
git config credential.helper "$helper $options"
```

## 설명

Git은 작업을 수행하기 위해 사용자의 자격 증명이 필요할 때가 있습니다. 예를 들어 HTTP로 원격 저장소에 접근하려면 사용자 이름과 비밀번호를 물어야 할 수 있습니다. 일부 원격 저장소는 개인 액세스 토큰이나 OAuth 액세스 토큰을 비밀번호로 받아들입니다. 이 매뉴얼은 Git이 이런 자격 증명을 요청하는 데 사용하는 메커니즘과, 자격 증명을 반복해서 입력하지 않게 해 주는 몇 가지 기능을 설명합니다.

## 자격 증명 요청하기

자격 증명 헬퍼가 정의되어 있지 않으면 Git은 다음 전략으로 사용자에게 사용자 이름과 비밀번호를 묻습니다.

1. `GIT_ASKPASS` 환경 변수가 설정되어 있으면 그 변수로 지정된 프로그램을 호출합니다. 명령줄로 프로그램에 적절한 프롬프트를 제공하고, 프로그램의 표준 출력에서 사용자의 입력을 읽습니다.
2. 그렇지 않고 `core.askPass` 구성 변수가 설정되어 있으면 그 값을 위와 같이 사용합니다.
3. 그렇지 않고 `SSH_ASKPASS` 환경 변수가 설정되어 있으면 그 값을 위와 같이 사용합니다.
4. 그렇지 않으면 터미널에서 사용자에게 입력을 요청합니다.

## 반복 피하기

같은 자격 증명을 반복해서 입력하는 것은 번거로울 수 있습니다. Git은 이런 불편을 줄이는 두 가지 방법을 제공합니다.

1. 주어진 인증 컨텍스트에 대한 사용자 이름의 정적 구성.
2. 비밀번호를 캐시하거나 저장하는, 또는 시스템 비밀번호 지갑이나 키체인과 상호작용하는 자격 증명 헬퍼.

첫 번째 방법은 간단하며, 비밀번호를 안전하게 저장할 곳이 없는 경우에 적합합니다. 일반적으로 구성에 다음을 추가하여 설정합니다.

```text
[credential "https://example.com"]
        username = me
```

반면 자격 증명 헬퍼는 Git이 사용자 이름과 비밀번호를 모두 요청할 수 있는 외부 프로그램이며, 보통 OS나 다른 프로그램이 제공하는 안전한 저장소와 연동합니다. 또는 자격 증명을 생성하는 헬퍼가 어떤 API를 통해 특정 서버의 자격 증명을 생성할 수도 있습니다.

헬퍼를 사용하려면 먼저 사용할 헬퍼를 선택해야 합니다(목록은 아래 참고).

서드파티 헬퍼가 설치되어 있을 수도 있습니다. `git help -a`의 출력에서 `credential-*`를 검색하고 각 헬퍼의 문서를 참고하세요. 헬퍼를 선택했으면 credential.helper 변수에 그 이름을 넣어 Git이 사용하도록 지시할 수 있습니다.

1. 헬퍼를 찾습니다.

    ```text
    $ git help -a | grep credential-
    credential-foo
    ```

2. 설명을 읽습니다.

    ```text
    $ git help credential-foo
    ```

3. Git에 그 헬퍼를 사용하도록 지시합니다.

    ```text
    $ git config --global credential.helper foo
    ```

### 사용할 수 있는 헬퍼

현재 Git에는 다음 헬퍼가 포함되어 있습니다.

cache

:   자격 증명을 짧은 시간 동안 메모리에 캐시합니다. 자세한 내용은 [git-credential-cache(1)](git-credential-cache.md)를 참고하세요.

store

:   자격 증명을 디스크에 무기한 저장합니다. 자세한 내용은 [git-credential-store(1)](git-credential-store.md)를 참고하세요.

안전한 영구 저장소를 갖춘 인기 있는 헬퍼는 다음과 같습니다.

- git-credential-libsecret (Linux)
- git-credential-osxkeychain (macOS)
- git-credential-wincred (Windows)
- [Git Credential Manager](https://github.com/git-ecosystem/git-credential-manager) (크로스 플랫폼, Git for Windows에 포함)

커뮤니티에서 <https://git-scm.com/doc/credential-helpers>에 Git 자격 증명 헬퍼의 포괄적인 목록을 관리합니다.

### OAuth

비밀번호나 개인 액세스 토큰을 입력하는 대신 OAuth 자격 증명 헬퍼를 사용할 수 있습니다. 최초 인증 때는 호스트로 연결되는 브라우저 창이 열립니다. 이후의 인증은 백그라운드에서 이루어집니다. 많은 인기 Git 호스트가 OAuth를 지원합니다.

OAuth를 지원하는 인기 있는 헬퍼는 다음과 같습니다.

- [Git Credential Manager](https://github.com/git-ecosystem/git-credential-manager) (크로스 플랫폼, Git for Windows에 포함)
- [git-credential-oauth](https://github.com/hickford/git-credential-oauth) (크로스 플랫폼, 많은 Linux 배포판에 포함)

## 자격 증명 컨텍스트

Git은 각 자격 증명에 URL로 정의되는 컨텍스트가 있다고 간주합니다. 이 컨텍스트는 컨텍스트별 구성을 조회하는 데 사용되며 모든 헬퍼에 전달됩니다. 헬퍼는 이를 안전한 저장소의 색인으로 사용할 수 있습니다.

예를 들어 `https://example.com/foo.git`에 접근한다고 가정합니다. Git은 구성 파일을 조회하여 이 컨텍스트와 일치하는 섹션이 있는지 확인할 때, 컨텍스트가 구성 파일에 있는 패턴의 더 구체적인 부분 집합이면 둘이 일치한다고 간주합니다. 예를 들어 구성 파일에 다음이 있다면

```text
[credential "https://example.com"]
        username = foo
```

일치합니다. 두 프로토콜이 같고 두 호스트도 같습니다. 하지만 다음 컨텍스트는 일치하지 않습니다.

```text
[credential "https://kernel.org"]
        username = foo
```

호스트 이름이 다르기 때문입니다. `foo.example.com`과도 일치하지 않습니다. Git은 두 호스트가 같은 도메인에 속하는지 고려하지 않고 호스트 이름을 정확히 비교합니다. 마찬가지로 `http://example.com`에 대한 구성 항목도 일치하지 않습니다. Git은 프로토콜을 정확히 비교합니다. 하지만 `http.<URL>.*` 옵션에서처럼 도메인 이름에 와일드카드와 그 밖의 패턴 일치 기법을 사용할 수 있습니다.

"패턴" URL에 경로 구성 요소가 포함되어 있으면 이 역시 접두 경로로 일치해야 합니다. 컨텍스트 `https://example.com/bar`는 `https://example.com/bar/baz.git`에 대한 구성 항목과 일치하지만, `https://example.com/other/repo.git`이나 (문자열 접두사이기는 하지만) `https://example.com/barry/repo.git`에 대한 구성 항목과는 일치하지 않습니다.

## 구성 옵션

자격 증명 컨텍스트의 옵션은 (모든 자격 증명에 적용되는) `credential.*` 또는 `credential.<URL>.*`에서 구성할 수 있으며, 여기서 &lt;URL&gt;은 위에서 설명한 대로 컨텍스트와 일치합니다.

다음 옵션은 두 위치 모두에서 사용할 수 있습니다.

helper

:   외부 자격 증명 헬퍼의 이름과 관련 옵션입니다. 헬퍼 이름이 절대 경로가 아니면 앞에 문자열 `git credential-`이 붙습니다. 결과 문자열은 셸이 실행합니다(예를 들어 이를 `foo --option=bar`로 설정하면 셸을 통해 `git credential-foo --option=bar`가 실행됩니다). 사용 예는 특정 헬퍼의 매뉴얼을 참고하세요.

    `credential.helper` 구성 변수가 여러 개 있으면 각 헬퍼를 차례로 시도하며, 각 헬퍼는 사용자 이름이나 비밀번호를 제공할 수도 있고 아무것도 제공하지 않을 수도 있습니다. Git이 사용자 이름과 만료되지 않은 비밀번호를 모두 얻으면 더 이상 헬퍼를 시도하지 않습니다.

    `credential.helper`를 빈 문자열로 구성하면 헬퍼 목록이 빈 목록으로 재설정됩니다(따라서 빈 문자열 헬퍼를 구성한 다음 원하는 헬퍼들을 이어서 구성하면 우선순위가 낮은 구성 파일에서 설정한 헬퍼를 재정의할 수 있습니다).

username

:   URL에 사용자 이름이 제공되지 않은 경우 사용할 기본 사용자 이름입니다.

useHttpPath

:   기본적으로 Git은 http URL의 "path" 구성 요소를 외부 헬퍼로 일치시킬 가치가 있다고 간주하지 않습니다. 즉, `https://example.com/foo.git`에 대해 저장된 자격 증명이 `https://example.com/bar.git`에도 사용됩니다. 이런 경우를 구분하려면 이 옵션을 `true`로 설정하세요.

## 사용자 정의 헬퍼

자격 증명을 보관하는 모든 시스템과 연동하는 사용자 정의 헬퍼를 직접 작성할 수 있습니다.

자격 증명 헬퍼는 장기 저장소에서 자격 증명을 가져오거나 장기 저장소에 저장하기 위해 Git이 실행하는 프로그램입니다(여기서 "장기"란 단지 단일 Git 프로세스보다 길다는 뜻입니다. 예를 들어 자격 증명을 메모리에 몇 분 동안 저장하거나 디스크에 무기한 저장할 수 있습니다).

각 헬퍼는 구성 변수 `credential.helper`(및 그 밖의 변수, [git-config(1)](git-config.md) 참고)에 있는 단일 문자열로 지정합니다. Git은 다음 규칙을 사용하여 이 문자열을 실행할 명령으로 변환합니다.

1. 헬퍼 문자열이 "!"로 시작하면 셸 스니펫으로 간주하며 "!" 뒤의 모든 내용이 명령이 됩니다.
2. 그렇지 않고 헬퍼 문자열이 절대 경로로 시작하면 헬퍼 문자열이 그대로 명령이 됩니다.
3. 그렇지 않으면 헬퍼 문자열 앞에 문자열 "git credential-"을 붙인 결과가 명령이 됩니다.

그런 다음 결과 명령에 "작업(operation)" 인수를 덧붙이고(자세한 내용은 아래 참고) 그 결과를 셸이 실행합니다.

다음은 몇 가지 지정 예입니다.

```text
# run "git credential-foo"
[credential]
        helper = foo

# same as above, but pass an argument to the helper
[credential]
        helper = "foo --bar=baz"

# the arguments are parsed by the shell, so use shell
# quoting if necessary
[credential]
        helper = "foo --bar='whitespace arg'"

# store helper (discouraged) with custom location for the db file;
# use `--file ~/.git-secret.txt`, rather than `--file=~/.git-secret.txt`,
# to allow the shell to expand tilde to the home directory.
[credential]
        helper = "store --file ~/.git-secret.txt"

# you can also use an absolute path, which will not use the git wrapper
[credential]
        helper = "/path/to/my/helper --with-arguments"

# or you can specify your own shell snippet
[credential "https://example.com"]
        username = your_user
        helper = "!f() { test \"$1\" = get && echo \"password=$(cat $HOME/.secret)\"; }; f"
```

일반적으로 위의 규칙 (3)이 사용자가 지정하기에 가장 간단합니다. 자격 증명 헬퍼의 작성자는 프로그램 이름을 "git-credential-$NAME"으로 짓고 설치할 때 `$PATH` 또는 `$GIT_EXEC_PATH`에 넣어 사용자를 돕도록 노력해야 합니다. 그러면 사용자가 `git config credential.helper $NAME`으로 헬퍼를 활성화할 수 있습니다.

헬퍼가 실행될 때 명령줄에 "작업(operation)" 인수 하나가 덧붙으며, 다음 중 하나입니다.

`get`

:   일치하는 자격 증명이 있으면 반환합니다.

`store`

:   헬퍼에 해당되는 경우 자격 증명을 저장합니다.

`erase`

:   일치하는 자격 증명이 있으면 헬퍼의 저장소에서 제거합니다.

자격 증명의 세부 정보는 헬퍼의 표준 입력 스트림으로 제공됩니다. 정확한 형식은 저수준 명령 `git credential`의 입출력 형식과 같습니다(자세한 명세는 [git-credential(1)](git-credential.md)의 `INPUT/OUTPUT FORMAT` 절 참고).

`get` 작업의 경우 헬퍼는 같은 형식으로 어트리뷰트 목록을 표준 출력에 출력해야 합니다(공통 어트리뷰트는 [git-credential(1)](git-credential.md) 참고). 헬퍼는 일부만 출력해도 되고, 제공할 유용한 것이 없으면 값을 전혀 출력하지 않아도 됩니다. 제공된 어트리뷰트는 Git의 자격 증명 하위 시스템이 이미 알고 있는 어트리뷰트를 덮어씁니다. 인식할 수 없는 어트리뷰트는 조용히 버려집니다.

모든 어트리뷰트를 재정의할 수 있지만, 잘 동작하는 헬퍼라면 사용자 이름과 비밀번호 이외의 어트리뷰트는 재정의하지 않아야 합니다.

헬퍼가 값이 `true` 또는 `1`인 `quit` 어트리뷰트를 출력하면, 더 이상 다른 헬퍼를 참조하지 않고 사용자에게 입력을 요청하지도 않습니다(자격 증명이 제공되지 않았다면 작업은 실패합니다).

마찬가지로 사용자 이름과 비밀번호가 모두 제공되면 더 이상 헬퍼를 참조하지 않습니다.

`store` 또는 `erase` 작업의 경우 헬퍼의 출력은 무시됩니다.

헬퍼가 요청된 작업을 수행하지 못하거나 사용자에게 잠재적인 문제를 알려야 하는 경우 표준 오류에 쓸 수 있습니다.

요청된 작업을 지원하지 않으면(예: 읽기 전용 저장소나 생성기) 요청을 조용히 무시해야 합니다.

헬퍼가 그 밖의 다른 작업을 받으면 요청을 조용히 무시해야 합니다. 이렇게 하면 나중에 작업을 추가할 여지가 남습니다(이전 헬퍼는 새 요청을 무시하기만 합니다).

## GIT

[git(1)](git.md) 모음의 일부입니다.
