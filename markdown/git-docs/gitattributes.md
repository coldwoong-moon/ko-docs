<!-- 원문: https://git-scm.com/docs/gitattributes | Git 레퍼런스 2.98.0 | 라이선스: GPL-2.0 | 번역 상태: 완료 -->

# gitattributes(5)

## 이름

gitattributes - 경로별 어트리뷰트 정의하기

## 개요

$GIT_DIR/info/attributes, .gitattributes

## 설명

`gitattributes` 파일은 경로 이름에 `attributes`(어트리뷰트)를 부여하는 단순한 텍스트 파일입니다.

`gitattributes` 파일의 각 줄은 다음 형식입니다.

```text
pattern attr1 attr2 ...
```

즉, 패턴 다음에 어트리뷰트 목록이 공백으로 구분되어 옵니다. 앞뒤 공백은 무시합니다. *#*으로 시작하는 줄은 무시합니다. 큰따옴표로 시작하는 패턴은 C 스타일로 따옴표 처리된 것입니다. 패턴이 해당 경로와 일치하면 그 줄에 나열된 어트리뷰트가 경로에 부여됩니다.

각 어트리뷰트는 주어진 경로에 대해 다음 상태 중 하나일 수 있습니다.

설정됨(Set)

:   경로가 특수한 값 "true"를 가진 어트리뷰트를 갖습니다. 어트리뷰트 목록에 어트리뷰트 이름만 적어서 지정합니다.

설정 해제됨(Unset)

:   경로가 특수한 값 "false"를 가진 어트리뷰트를 갖습니다. 어트리뷰트 목록에 대시 `-`를 앞에 붙인 어트리뷰트 이름을 적어서 지정합니다.

값으로 설정됨(Set to a value)

:   경로가 지정한 문자열 값을 가진 어트리뷰트를 갖습니다. 어트리뷰트 목록에 어트리뷰트 이름, 등호 `=`, 값을 차례로 적어서 지정합니다.

지정되지 않음(Unspecified)

:   경로와 일치하는 패턴이 없고, 경로에 어트리뷰트가 있는지 없는지 말해 주는 것이 없으면 그 경로의 어트리뷰트는 지정되지 않음(Unspecified) 상태라고 합니다.

둘 이상의 패턴이 경로와 일치하면 뒤쪽 줄이 앞쪽 줄을 재정의합니다. 이 재정의는 어트리뷰트별로 이루어집니다.

패턴이 경로와 일치하는 규칙은 `.gitignore` 파일과 같지만([gitignore(5)](gitignore.md) 참고), 몇 가지 예외가 있습니다.

- 부정 패턴은 금지됩니다.
- 디렉터리와 일치하는 패턴이 그 디렉터리 안의 경로와 재귀적으로 일치하지는 않습니다(따라서 어트리뷰트 파일에서 끝에 슬래시를 붙이는 `path/` 구문은 의미가 없습니다. 대신 `path/**`를 사용하세요).

경로에 어떤 어트리뷰트를 할당할지 결정할 때 Git은 `$GIT_DIR/info/attributes` 파일(우선순위가 가장 높음), 해당 경로와 같은 디렉터리에 있는 `.gitattributes` 파일, 그리고 작업 트리의 최상위까지 그 상위 디렉터리들의 파일을 참조합니다(`.gitattributes`가 있는 디렉터리가 해당 경로에서 멀수록 우선순위가 낮습니다). 마지막으로 전역 파일과 시스템 전체 파일을 고려합니다(우선순위가 가장 낮음).

작업 트리에 `.gitattributes` 파일이 없으면 인덱스에 있는 해당 경로를 대신 사용합니다. 체크아웃 과정에서는 인덱스의 `.gitattributes`를 먼저 사용하고 작업 트리의 파일을 대안으로 사용합니다.

단일 저장소에만 영향을 주려면(즉, 그 저장소에서 특정 사용자의 워크플로에만 해당하는 파일에 어트리뷰트를 할당하려면) 어트리뷰트를 `$GIT_DIR/info/attributes` 파일에 두어야 합니다. 버전 관리하고 다른 저장소로 배포해야 하는 어트리뷰트(즉, 모든 사용자에게 의미 있는 어트리뷰트)는 `.gitattributes` 파일에 넣어야 합니다. 한 사용자의 모든 저장소에 영향을 주어야 하는 어트리뷰트는 `core.attributesFile` 구성 옵션으로 지정한 파일에 두어야 합니다([git-config(1)](git-config.md) 참고). 기본값은 $XDG_CONFIG_HOME/git/attributes입니다. $XDG_CONFIG_HOME이 설정되지 않았거나 비어 있으면 $HOME/.config/git/attributes를 대신 사용합니다. 시스템의 모든 사용자를 위한 어트리뷰트는 `$`(`prefix`)`/etc/gitattributes` 파일에 두어야 합니다.

때로는 경로의 어트리뷰트 설정을 `Unspecified` 상태로 재정의해야 할 수 있습니다. 어트리뷰트 이름 앞에 느낌표 !를 붙여 적으면 됩니다.

## 예약된 BUILTIN\_\* 어트리뷰트

builtin\_\*는 내장 어트리뷰트 값을 위해 예약된 네임스페이스입니다. 이 네임스페이스에 속하는 사용자 정의 어트리뷰트는 무시되고 경고가 발생합니다.

### `builtin_objectmode`

이 어트리뷰트는 파일 비트 모드(40000, 120000, 160000, 100755, 100644)로 파일을 필터링하기 위한 것입니다. 예: *:(attr:builtin_objectmode=160000)*. `git check-attr builtin_objectmode -- <file>`로도 이 값을 확인할 수 있습니다. 객체가 인덱스에 없으면 `git check-attr --cached`는 unspecified를 반환합니다.

## 효과

Git의 일부 동작은 경로에 특정 어트리뷰트를 할당하여 영향을 줄 수 있습니다. 현재 다음 동작이 어트리뷰트를 인식합니다.

### 체크아웃과 체크인

이 어트리뷰트들은 *git switch*, *git checkout*, *git merge* 같은 명령을 실행할 때 저장소에 저장된 내용을 작업 트리 파일로 복사하는 방식에 영향을 줍니다. 또한 작업 트리에서 준비한 내용을 *git add*와 *git commit* 시 Git이 저장소에 저장하는 방식에도 영향을 줍니다.

#### `text`

이 어트리뷰트는 경로를 텍스트 파일로 표시하며, 이로써 줄 끝(end-of-line) 변환이 활성화됩니다. 일치하는 파일을 인덱스에 추가하면 파일의 줄 끝이 인덱스에서 LF로 정규화됩니다. 반대로 파일을 인덱스에서 작업 디렉터리로 복사할 때는 `eol` 어트리뷰트, Git 구성, 플랫폼에 따라 줄 끝이 LF에서 CRLF로 변환될 수 있습니다(아래 `eol` 설명 참고).

설정됨(Set)

:   경로에 `text` 어트리뷰트를 설정하면 위에서 설명한 대로 체크인과 체크아웃 시 줄 끝 변환이 활성화됩니다. 파일이 이전에 CRLF 줄 끝으로 Git에 추가되었더라도, 파일을 체크인할 때마다 인덱스에서 줄 끝이 LF로 정규화됩니다.

설정 해제됨(Unset)

:   경로에서 `text` 어트리뷰트를 설정 해제하면 Git이 체크인이나 체크아웃 시 줄 끝 변환을 시도하지 않습니다.

문자열 값 "auto"로 설정

:   `text`를 "auto"로 설정하면 Git이 파일이 텍스트인지 바이너리인지 스스로 판단합니다. 텍스트이고 파일이 CRLF 줄 끝으로 이미 Git에 들어 있지 않았다면, 위에서 설명한 대로 체크인과 체크아웃 시 줄 끝을 변환합니다. 그렇지 않으면 체크인이나 체크아웃 시 변환하지 않습니다.

지정되지 않음(Unspecified)

:   `text` 어트리뷰트가 지정되지 않으면 Git은 `core.autocrlf` 구성 변수를 사용하여 파일을 변환할지 결정합니다.

그 밖의 값을 지정하면 Git은 `text`가 지정되지 않은 것처럼 동작합니다.

#### `eol`

이 어트리뷰트는 경로를 체크아웃할 때 작업 트리에서 특정 줄 끝 스타일을 사용하도록 표시합니다. `text` 또는 `text=auto`가 설정된 경우에만 효과가 있지만(위 참고), `text`가 지정되지 않은 상태에서 `eol`을 지정하면 `text`가 자동으로 설정됩니다.

문자열 값 "crlf"로 설정

:   이 설정은 파일을 체크아웃할 때 작업 디렉터리에 있는 파일의 줄 끝을 CRLF로 변환합니다.

문자열 값 "lf"로 설정

:   이 설정은 파일을 체크아웃할 때 작업 디렉터리에서 인덱스와 같은 줄 끝을 사용합니다.

지정되지 않음(Unspecified)

:   파일의 `eol` 어트리뷰트가 지정되지 않으면 작업 디렉터리의 줄 끝은 `core.autocrlf` 또는 `core.eol` 구성 변수로 결정됩니다([git-config(1)](git-config.md)에서 해당 옵션의 정의 참고). `text`가 설정되었지만 두 변수가 모두 설정되지 않은 경우 기본값은 Windows에서 `eol=crlf`, 그 밖의 모든 플랫폼에서 `eol=lf`입니다.

#### `crlf` 어트리뷰트와의 하위 호환성

하위 호환성을 위해 `crlf` 어트리뷰트는 다음과 같이 해석됩니다.

```text
crlf            text
-crlf           -text
crlf=input      eol=lf
```

#### 줄 끝 변환

Git은 보통 파일 내용을 그대로 두지만, 저장소에서 줄 끝을 LF로 정규화하고, 선택적으로 파일을 체크아웃할 때 CRLF로 변환하도록 구성할 수 있습니다.

작업하는 저장소와 관계없이 작업 디렉터리에서 단순히 CRLF 줄 끝을 사용하고 싶다면, 어트리뷰트를 전혀 사용하지 않고 구성 변수 "core.autocrlf"를 설정하면 됩니다.

```text
[core]
        autocrlf = true
```

이렇게 한다고 텍스트 파일의 정규화가 강제되지는 않습니다. 하지만 저장소에 새로 들여오는 텍스트 파일은 추가될 때 줄 끝이 LF로 정규화되고, 저장소에서 이미 정규화된 파일은 정규화된 상태로 유지됩니다.

어느 기여자가 저장소에 들여오는 텍스트 파일이든 줄 끝이 정규화되도록 하려면 *모든* 파일에 대해 `text` 어트리뷰트를 "auto"로 설정하면 됩니다.

```text
*       text=auto
```

어트리뷰트를 사용하면 줄 끝을 변환하는 방식을 세밀하게 제어할 수 있습니다. 다음은 Git이 .txt, .vcproj, .sh 파일을 정규화하고, 작업 디렉터리에서 .vcproj 파일은 CRLF, .sh 파일은 LF를 갖도록 하며, .jpg 파일은 내용과 관계없이 정규화되지 않도록 하는 예입니다.

```text
*               text=auto
*.txt           text
*.vcproj        text eol=crlf
*.sh            text eol=lf
*.jpg           -text
```

!!! note "Note"

    중앙 저장소로 푸시하고 풀하는 크로스 플랫폼 프로젝트에서 `text=auto` 변환을 활성화하면, CRLF가 들어 있는 텍스트 파일을 정규화해야 합니다.

깨끗한 작업 디렉터리에서 다음을 실행합니다.

```text
$ echo "* text=auto" >.gitattributes
$ git add --renormalize .
$ git status        # Show files that will be normalized
$ git commit -m "Introduce end-of-line normalization"
```

정규화하면 안 되는 파일이 *git status*에 나타나면 *git add -u*를 실행하기 전에 해당 파일의 `text` 어트리뷰트를 설정 해제합니다.

```text
manual.pdf      -text
```

반대로 Git이 감지하지 못하는 텍스트 파일은 수동으로 정규화를 활성화할 수 있습니다.

```text
weirdchars.txt  text
```

`core.safecrlf`를 "true" 또는 "warn"으로 설정하면 Git은 현재 `core.autocrlf` 설정에서 변환을 되돌릴 수 있는지 확인합니다. "true"이면 Git은 되돌릴 수 없는 변환을 거부하고, "warn"이면 경고만 출력하고 되돌릴 수 없는 변환을 받아들입니다. 이 안전 장치는 작업 트리의 파일에 그런 변환이 이루어지는 것을 막기 위해 작동하지만 몇 가지 예외가 있습니다. 비록…

- *git add* 자체는 작업 트리의 파일을 건드리지 않지만, 다음 체크아웃이 건드리게 되므로 안전 장치가 작동합니다.
- 패치로 텍스트 파일을 업데이트하는 *git apply*는 작업 트리의 파일을 건드리지만, 이 작업은 텍스트 파일에 관한 것이고 CRLF 변환은 줄 끝의 불일치를 고치는 것이므로 안전 장치가 작동하지 않습니다.
- *git diff* 자체는 작업 트리의 파일을 건드리지 않지만, 다음에 *git add*할 변경 사항을 살펴보기 위해 자주 실행됩니다. 잠재적인 문제를 일찍 발견할 수 있도록 안전 장치가 작동합니다.

#### `working-tree-encoding`

Git은 ASCII 또는 그 상위 집합(예: UTF-8, ISO-8859-1, …)으로 인코딩된 파일을 텍스트 파일로 인식합니다. 그 밖의 특정 인코딩(예: UTF-16)으로 인코딩된 파일은 바이너리로 해석됩니다. 따라서 Git에 내장된 텍스트 처리 도구(예: *git diff*)와 대부분의 Git 웹 프런트엔드는 기본적으로 이런 파일의 내용을 표시하지 않습니다.

이런 경우 `working-tree-encoding` 어트리뷰트로 작업 디렉터리에 있는 파일의 인코딩을 Git에 알려 줄 수 있습니다. 이 어트리뷰트가 있는 파일을 Git에 추가하면 Git은 내용을 지정된 인코딩에서 UTF-8로 다시 인코딩합니다. 마지막으로 Git은 UTF-8로 인코딩된 내용을 내부 자료 구조("인덱스"라고 함)에 저장합니다. 체크아웃할 때는 내용을 지정된 인코딩으로 되돌려 인코딩합니다.

`working-tree-encoding` 어트리뷰트를 사용할 때는 여러 함정이 있을 수 있다는 점에 유의하세요.

- 다른 Git 구현(예: JGit 또는 libgit2)과 이전 Git 버전(2018년 3월 기준)은 `working-tree-encoding` 어트리뷰트를 지원하지 않습니다. 저장소에서 `working-tree-encoding` 어트리뷰트를 사용하기로 했다면 그 저장소로 작업하는 모든 클라이언트가 이를 지원하는지 확인할 것을 강력히 권장합니다.

    예를 들어 Microsoft Visual Studio 리소스 파일(`*.rc`)이나 PowerShell 스크립트 파일(`*.ps1`)은 UTF-16으로 인코딩되는 경우가 있습니다. `*.ps1` 파일을 UTF-16으로 선언하고 `working-tree-encoding`이 활성화된 Git 클라이언트로 `foo.ps1`을 추가하면, `foo.ps1`은 내부적으로 UTF-8로 저장됩니다. `working-tree-encoding`을 지원하지 않는 클라이언트는 `foo.ps1`을 UTF-8로 인코딩된 파일로 체크아웃합니다. 이는 보통 이 파일의 사용자에게 문제를 일으킵니다.

    `working-tree-encoding` 어트리뷰트를 지원하지 않는 Git 클라이언트가 새 파일 `bar.ps1`을 추가하면 `bar.ps1`은 내부적으로 "있는 그대로"(이 예에서는 아마도 UTF-16으로) 저장됩니다. `working-tree-encoding`을 지원하는 클라이언트는 내부 내용을 UTF-8로 해석하고 체크아웃할 때 UTF-16으로 변환하려고 시도합니다. 이 작업은 실패하고 오류를 일으킵니다.

- 내용을 UTF가 아닌 인코딩으로 다시 인코딩하면 변환이 UTF-8 왕복에 안전하지 않을 수 있어 오류가 발생할 수 있습니다. 사용하는 인코딩이 왕복에 안전하지 않다고 의심되면 `core.checkRoundtripEncoding`에 추가하여 Git이 왕복 인코딩을 검사하도록 하세요([git-config(1)](git-config.md) 참고). SHIFT-JIS(일본어 문자 집합)는 UTF-8과의 왕복에 문제가 있는 것으로 알려져 있어 기본적으로 검사합니다.
- 내용을 다시 인코딩하려면 자원이 필요하므로 특정 Git 작업(예: *git checkout* 또는 *git add*)이 느려질 수 있습니다.

파일을 UTF-8 인코딩으로 저장할 수 없고 Git이 그 내용을 텍스트로 처리할 수 있기를 원하는 경우에만 `working-tree-encoding` 어트리뷰트를 사용하세요.

예를 들어 *\*.ps1* 파일이 바이트 순서 표시(BOM)가 있는 UTF-16으로 인코딩되어 있고 플랫폼에 따라 Git이 자동으로 줄 끝을 변환하게 하려면 다음 어트리뷰트를 사용합니다.

```text
*.ps1           text working-tree-encoding=UTF-16
```

*\*.ps1* 파일이 BOM 없는 UTF-16 리틀 엔디언으로 인코딩되어 있고 작업 디렉터리에서 Git이 Windows 줄 끝을 사용하게 하려면 다음 어트리뷰트를 사용합니다(BOM이 있는 UTF-16 리틀 엔디언을 원하면 `UTF-16LE` 대신 `UTF-16LE-BOM`을 사용하세요). `working-tree-encoding` 어트리뷰트를 사용할 때는 모호함을 피하기 위해 `eol`로 줄 끝을 명시적으로 정의할 것을 강력히 권장합니다.

```text
*.ps1           text working-tree-encoding=UTF-16LE eol=crlf
```

다음 명령으로 플랫폼에서 사용할 수 있는 모든 인코딩의 목록을 얻을 수 있습니다.

```text
iconv --list
```

파일의 인코딩을 모르면 `file` 명령으로 인코딩을 추측할 수 있습니다.

```text
file foo.ps1
```

#### `ident`

경로에 `ident` 어트리뷰트가 설정되면 Git은 체크아웃할 때 블롭 객체의 `$Id$`를 `$Id:`, 40자 16진수 블롭 객체 이름, 달러 기호 `$`를 차례로 이은 것으로 바꿉니다. 워크트리 파일에서 `$Id:`로 시작하고 `$`로 끝나는 바이트 시퀀스는 체크인할 때 `$Id$`로 바뀝니다.

#### `filter`

`filter` 어트리뷰트는 구성에 지정된 필터 드라이버의 이름을 나타내는 문자열 값으로 설정할 수 있습니다.

필터 드라이버는 `clean` 명령과 `smudge` 명령으로 구성되며, 둘 중 어느 것이든 지정하지 않을 수 있습니다. 체크아웃할 때 `smudge` 명령이 지정되어 있으면 이 명령에 블롭 객체를 표준 입력으로 전달하고, 그 표준 출력으로 워크트리 파일을 업데이트합니다. 마찬가지로 `clean` 명령은 체크인할 때 워크트리 파일의 내용을 변환하는 데 사용됩니다. 기본적으로 이 명령들은 블롭 하나만 처리하고 종료합니다. `clean` 및/또는 `smudge` 필터 대신 장시간 실행되는 `process` 필터를 사용하면, Git은 `git add --all` 같은 단일 Git 명령의 전체 수명 동안 필터 명령을 한 번만 호출하여 모든 블롭을 처리할 수 있습니다. 장시간 실행되는 `process` 필터가 구성되어 있으면 구성된 단일 블롭 필터보다 항상 우선합니다. `process` 필터와 통신하는 데 사용하는 프로토콜은 아래 절의 설명을 참고하세요.

내용 필터링의 한 가지 용도는 플랫폼, 파일 시스템, 사용자가 쓰기에 더 편리한 형태로 내용을 다듬는 것입니다. 이 운용 방식에서 핵심은 "더 편리한"이지 "사용할 수 없는 것을 사용할 수 있게 바꾸기"가 아닙니다. 다시 말해, 누군가 필터 드라이버 정의를 해제하거나 적절한 필터 프로그램을 갖고 있지 않더라도 프로젝트를 계속 사용할 수 있어야 한다는 것이 의도입니다.

내용 필터링의 또 다른 용도는 직접 사용할 수 없는 내용(예: Git 외부에 저장된 실제 내용을 가리키는 UUID, 또는 암호화된 내용)을 저장소에 저장하고, 체크아웃할 때 사용할 수 있는 형태로 바꾸는 것(예: 외부 내용 다운로드, 암호화된 내용 복호화)입니다.

이 두 필터는 서로 다르게 동작하며, 기본적으로 필터는 내용을 더 편리한 형태로 다듬는 전자로 간주됩니다. 구성에 필터 드라이버 정의가 없거나 필터 드라이버가 0이 아닌 상태로 종료하는 것은 오류가 아니며, 필터가 아무 일도 하지 않고 그대로 통과시키게 됩니다.

filter.&lt;driver&gt;.required 구성 변수를 `true`로 설정하여, 필터가 그 자체로는 사용할 수 없는 내용을 사용할 수 있는 내용으로 바꾼다고 선언할 수 있습니다.

참고: clean 필터를 변경할 때마다 저장소를 다시 정규화해야 합니다: $ git add --renormalize .

예를 들어 .gitattributes에서 경로에 `filter` 어트리뷰트를 할당합니다.

```text
*.c     filter=indent
```

그런 다음 .git/config에 "filter.indent.clean"과 "filter.indent.smudge" 구성을 정의하여, 소스 파일을 체크인할 때("clean" 실행)와 체크아웃할 때(명령이 "cat"이므로 변경 없음) C 프로그램의 내용을 수정할 명령 쌍을 지정합니다.

```text
[filter "indent"]
        clean = indent
        smudge = cat
```

가장 좋은 결과를 얻으려면 `clean`은 두 번 실행해도 출력을 더 바꾸지 않아야 하고("clean→clean"이 "clean"과 같아야 함), `smudge` 명령을 여러 번 실행해도 `clean`의 출력이 바뀌지 않아야 합니다("smudge→smudge→clean"이 "clean"과 같아야 함). 아래 병합 관련 절을 참고하세요.

"indent" 필터는 이 점에서 잘 동작합니다. 이미 올바르게 들여쓴 입력은 수정하지 않습니다. 이 경우 smudge 필터가 없다는 것은 clean 필터가 자신의 출력을 수정 없이 받아들여야 *한다*는 뜻입니다.

저장된 내용을 사용할 수 있게 하려면 필터가 *반드시* 성공해야 하는 경우, 구성에서 필터를 `required`로 선언할 수 있습니다.

```text
[filter "crypt"]
        clean = openssl enc ...
        smudge = openssl enc -d ...
        required
```

필터 명령줄의 "%f" 시퀀스는 필터가 작업 중인 파일의 이름으로 바뀝니다. 필터는 이를 키워드 치환에 사용할 수 있습니다. 예를 들면 다음과 같습니다.

```text
[filter "p4"]
        clean = git-p4-filter --clean %f
        smudge = git-p4-filter --smudge %f
```

"%f"는 작업 중인 경로의 이름이라는 점에 유의하세요. 필터링하는 버전에 따라 디스크에 해당 파일이 없거나 내용이 다를 수 있습니다. 따라서 smudge와 clean 명령은 디스크의 파일에 접근하려고 해서는 안 되며, 표준 입력으로 제공된 내용에 대한 필터로만 동작해야 합니다.

#### 장시간 실행되는 필터 프로세스

필터 명령(문자열 값)이 `filter.<driver>.process`로 정의되어 있으면 Git은 단일 Git 명령의 전체 수명 동안 필터를 한 번만 호출하여 모든 블롭을 처리할 수 있습니다. 이는 장시간 실행 프로세스 프로토콜(Documentation/technical/long-running-process-protocol.adoc에 설명됨)을 사용하여 이루어집니다.

clean이나 smudge가 필요한 첫 번째 파일을 만나면 Git은 필터를 시작하고 핸드셰이크를 수행합니다. 핸드셰이크에서 Git이 보내는 환영 메시지는 "git-filter-client"이고, 버전 2만 지원되며, 지원되는 기능(capability)은 "clean", "smudge", "delay"입니다.

그 후 Git은 플러시 패킷으로 끝나는 "key=value" 쌍의 목록을 보냅니다. 이 목록에는 최소한 필터 명령(지원되는 기능에 따름)과 저장소 루트를 기준으로 한 필터링할 파일의 경로 이름이 들어 있습니다. 플러시 패킷 바로 다음에 Git은 0개 이상의 pkt-line 패킷으로 나눈 내용과, 내용을 끝내는 플러시 패킷을 보냅니다. 필터는 내용과 마지막 플러시 패킷을 받기 전에 어떤 응답도 보내서는 안 된다는 점에 유의하세요. 또한 "key=value" 쌍의 "value"에는 "=" 문자가 들어갈 수 있지만 key에는 절대 들어가지 않는다는 점에도 유의하세요.

```text
packet:          git> command=smudge
packet:          git> pathname=path/testfile.dat
packet:          git> 0000
packet:          git> CONTENT
packet:          git> 0000
```

필터는 플러시 패킷으로 끝나는 "key=value" 쌍의 목록으로 응답해야 합니다. 필터에 문제가 없으면 목록에 "success" 상태가 들어 있어야 합니다. 이 패킷들 바로 다음에 필터는 0개 이상의 pkt-line 패킷으로 내용을 보내고 끝에 플러시 패킷을 보내야 합니다. 마지막으로 플러시 패킷으로 끝나는 두 번째 "key=value" 쌍 목록을 보내야 합니다. 필터는 두 번째 목록에서 상태를 변경하거나 빈 목록으로 상태를 그대로 유지할 수 있습니다. 빈 목록이더라도 반드시 플러시 패킷으로 끝나야 한다는 점에 유의하세요.

```text
packet:          git< status=success
packet:          git< 0000
packet:          git< SMUDGED_CONTENT
packet:          git< 0000
packet:          git< 0000  # empty list, keep "status=success" unchanged!
```

결과 내용이 비어 있으면 필터는 "success" 상태와 빈 내용을 알리는 플러시 패킷으로 응답해야 합니다.

```text
packet:          git< status=success
packet:          git< 0000
packet:          git< 0000  # empty content!
packet:          git< 0000  # empty list, keep "status=success" unchanged!
```

필터가 내용을 처리할 수 없거나 처리하기를 원하지 않으면 "error" 상태로 응답해야 합니다.

```text
packet:          git< status=error
packet:          git< 0000
```

처리 중에 필터에서 오류가 발생하면 내용을 (일부 또는 전부) 보낸 후에 "error" 상태를 보낼 수 있습니다.

```text
packet:          git< status=success
packet:          git< 0000
packet:          git< HALF_WRITTEN_ERRONEOUS_CONTENT
packet:          git< 0000
packet:          git< status=error
packet:          git< 0000
```

필터가 해당 내용뿐 아니라 Git 프로세스의 수명 동안 이후의 모든 내용을 처리할 수 없거나 처리하기를 원하지 않으면, 프로토콜의 어느 시점에서든 "abort" 상태로 응답해야 합니다.

```text
packet:          git< status=abort
packet:          git< 0000
```

"error"/"abort" 상태가 설정되어도 Git은 필터 프로세스를 중지하거나 다시 시작하지 않습니다. 하지만 Git은 `filter.<driver>.required` 플래그에 따라 종료 코드를 설정하며, 이는 `filter.<driver>.clean` / `filter.<driver>.smudge` 메커니즘의 동작을 본뜬 것입니다.

통신 중에 필터가 죽거나 프로토콜을 지키지 않으면 Git은 필터 프로세스를 중지하고, 처리해야 할 다음 파일에서 다시 시작합니다. `filter.<driver>.required` 플래그에 따라 Git은 이를 오류로 해석합니다.

#### 지연

필터가 "delay" 기능을 지원하면 Git은 필터 명령과 경로 이름 다음에 "can-delay" 플래그를 보낼 수 있습니다. 이 플래그는 필터가 내용 없이 "delayed" 상태와 플러시 패킷으로 응답하여 현재 블롭의 필터링을 지연할 수 있음을(예: 네트워크 지연 시간을 보상하기 위해) 나타냅니다.

```text
packet:          git> command=smudge
packet:          git> pathname=path/testfile.dat
packet:          git> can-delay=1
packet:          git> 0000
packet:          git> CONTENT
packet:          git> 0000
packet:          git< status=delayed
packet:          git< 0000
```

필터가 "delay" 기능을 지원하면 "list_available_blobs" 명령도 지원해야 합니다. Git이 이 명령을 보내면 필터는 앞서 지연되었다가 이제 사용할 수 있게 된 블롭을 나타내는 경로 이름 목록을 반환해야 합니다. 목록은 플러시 패킷으로 끝나야 하고, 그다음에 역시 플러시 패킷으로 끝나는 "success" 상태가 와야 합니다. 지연된 경로의 블롭 중 아직 사용할 수 있는 것이 없으면, 필터는 하나 이상의 블롭을 사용할 수 있을 때까지 응답을 차단해야 합니다. 필터는 빈 목록을 보내 더 이상 지연된 블롭이 없음을 Git에 알릴 수 있습니다. 필터가 빈 목록으로 응답하는 즉시 Git은 요청을 멈춥니다. 이 시점까지 Git이 받지 못한 모든 블롭은 누락된 것으로 간주되어 오류가 발생합니다.

```text
packet:          git> command=list_available_blobs
packet:          git> 0000
packet:          git< pathname=path/testfile.dat
packet:          git< pathname=path/otherfile.dat
packet:          git< 0000
packet:          git< status=success
packet:          git< 0000
```

경로 이름을 받은 후 Git은 해당 블롭을 다시 요청합니다. 이 요청에는 경로 이름과 빈 내용 섹션이 들어 있습니다. 필터는 위에서 설명한 일반적인 방식으로 smudge한 내용을 응답해야 합니다.

```text
packet:          git> command=smudge
packet:          git> pathname=path/testfile.dat
packet:          git> 0000
packet:          git> 0000  # empty content!
packet:          git< status=success
packet:          git< 0000
packet:          git< SMUDGED_CONTENT
packet:          git< 0000
packet:          git< 0000  # empty list, keep "status=success" unchanged!
```

#### 예제

장시간 실행되는 필터의 데모 구현은 Git 코어 저장소의 `contrib/long-running-filter/example.pl`에서 찾을 수 있습니다. 직접 장시간 실행되는 필터 프로세스를 개발한다면 `GIT_TRACE_PACKET` 환경 변수가 디버깅에 큰 도움이 될 수 있습니다([git(1)](git.md) 참고).

기존 `filter.<driver>.clean` 또는 `filter.<driver>.smudge` 명령을 `filter.<driver>.process`와 함께 사용할 수 없다는 점에 유의하세요. 앞의 두 가지는 마지막 것과 다른 프로세스 간 통신 프로토콜을 사용하기 때문입니다.

#### 체크인/체크아웃 어트리뷰트 간의 상호작용

체크인 코드 경로에서 워크트리 파일은 먼저 `filter` 드라이버로 변환되고(지정되어 있고 해당 드라이버가 정의된 경우), 그 결과가 `ident`로 처리된 다음(지정된 경우), 마지막으로 `text`로 처리됩니다(역시 지정되어 있고 적용할 수 있는 경우).

체크아웃 코드 경로에서 블롭 내용은 먼저 `text`로, 그다음 `ident`로 변환된 후 `filter`에 전달됩니다.

#### 체크인/체크아웃 어트리뷰트가 다른 브랜치 병합하기

clean/smudge 필터나 text/eol/ident 어트리뷰트를 추가하는 것처럼, 파일의 표준 저장소 형식을 바꾸는 어트리뷰트를 파일에 추가했다면, 그 어트리뷰트가 없는 것을 병합할 때 보통 병합 충돌이 발생합니다.

이런 불필요한 병합 충돌을 막으려면 `merge.renormalize` 구성 변수를 설정하여, 3-way 내용 병합이 필요한 각 파일의 세 단계 모두에 대해 가상 체크아웃과 체크인을 실행하도록 Git에 지시할 수 있습니다. 이렇게 하면 변환된 파일을 변환되지 않은 파일과 병합할 때 체크인 변환으로 생긴 변경 사항이 가짜 병합 충돌을 일으키는 것을 막을 수 있습니다.

이미 smudge된 파일에 대해서도 "smudge→clean"의 출력이 "clean"과 같기만 하면, 이 전략은 필터와 관련된 모든 충돌을 자동으로 해결합니다. 이렇게 동작하지 않는 필터는 수동으로 해결해야 하는 추가 병합 충돌을 일으킬 수 있습니다.

### diff 텍스트 생성하기

#### `diff`

`diff` 어트리뷰트는 Git이 특정 파일의 diff를 생성하는 방식에 영향을 줍니다. 경로에 대해 텍스트 패치를 생성할지, 아니면 경로를 바이너리 파일로 취급할지 Git에 알려 줄 수 있습니다. 또한 헝크 헤더 `@@ -k,l +n,m @@` 줄에 어떤 줄을 표시할지에 영향을 주거나, 외부 명령으로 diff를 생성하도록 하거나, diff를 생성하기 전에 바이너리 파일을 텍스트 형식으로 변환하도록 Git에 요청할 수 있습니다.

설정됨(Set)

:   `diff` 어트리뷰트가 설정된 경로는 NUL처럼 텍스트 파일에 보통 나타나지 않는 바이트 값이 들어 있더라도 텍스트로 취급됩니다.

설정 해제됨(Unset)

:   `diff` 어트리뷰트가 설정 해제된 경로는 `Binary files differ`(또는 바이너리 패치가 활성화된 경우 바이너리 패치)를 생성합니다.

지정되지 않음(Unspecified)

:   `diff` 어트리뷰트가 지정되지 않은 경로는 먼저 내용을 검사하여, 텍스트처럼 보이고 core.bigFileThreshold보다 작으면 텍스트로 취급합니다. 그렇지 않으면 `Binary files differ`를 생성합니다.

문자열(String)

:   지정한 diff 드라이버를 사용하여 diff를 표시합니다. 각 드라이버는 다음 절에서 설명하는 옵션을 하나 이상 지정할 수 있습니다. diff 드라이버 "foo"의 옵션은 Git 구성 파일의 "diff.foo" 섹션에 있는 구성 변수로 정의합니다.

#### 외부 diff 드라이버 정의하기

diff 드라이버의 정의는 `gitattributes` 파일이 아니라 `gitconfig`에서 이루어지므로, 엄밀히 말하면 이 매뉴얼 페이지는 이를 다루기에 적절한 곳이 아닙니다. 하지만…

외부 diff 드라이버 `jcdiff`를 정의하려면 `$GIT_DIR/config` 파일(또는 `$HOME/.gitconfig` 파일)에 다음과 같은 섹션을 추가합니다.

```text
[diff "jcdiff"]
        command = j-c-diff
```

`diff` 어트리뷰트가 `jcdiff`로 설정된 경로의 diff를 표시해야 할 때, Git은 위 구성으로 지정한 명령, 즉 `j-c-diff`를 `GIT_EXTERNAL_DIFF` 프로그램을 호출할 때와 똑같이 7개의 매개변수와 함께 호출합니다. 자세한 내용은 [git(1)](git.md)을 참고하세요.

프로그램이 특정 변경 사항을 무시할 수 있다면(`git diff --ignore-space-change`와 비슷하게) `trustExitCode` 옵션도 true로 설정합니다. 그러면 프로그램은 의미 있는 변경 사항을 발견했을 때 종료 코드 1을, 그렇지 않으면 0을 반환해야 합니다.

#### 내부 diff 알고리즘 설정하기

diff 알고리즘은 `diff.algorithm` 구성 키로 설정할 수 있지만, 때로는 경로별로 diff 알고리즘을 설정하는 것이 유용할 수 있습니다. 예를 들어 매번 명령줄로 알고리즘을 전달하지 않고도 .json 파일에는 `minimal` diff 알고리즘을, .c 파일에는 `histogram`을 사용하고 싶을 수 있습니다.

먼저 `.gitattributes`에서 경로에 `diff` 어트리뷰트를 할당합니다.

```text
*.json diff=<name>
```

그런 다음 "diff.&lt;name&gt;.algorithm" 구성을 정의하여 `myers`, `patience`, `minimal`, `histogram` 중에서 diff 알고리즘을 지정합니다.

```text
[diff "<name>"]
  algorithm = histogram
```

이 diff 알고리즘은 git-diff(1), git-show(1) 같은 사용자용 diff 출력에 적용되며 `--stat` 출력에도 사용됩니다. 병합 메커니즘은 이 방법으로 설정한 diff 알고리즘을 사용하지 않습니다.

!!! note "Note"

    `diff=<name>` 어트리뷰트가 있는 경로에 `diff.<name>.command`가 정의되어 있으면 외부 diff 드라이버로 실행되며(위 참고), `diff.<name>.algorithm`을 추가해도 효과가 없습니다. 알고리즘이 외부 diff 드라이버에 전달되지 않기 때문입니다.

#### 사용자 정의 헝크 헤더 정의하기

텍스트 diff 출력에서 각 변경 그룹("헝크"라고 함)의 앞에는 다음 형식의 줄이 붙습니다.

```text
@@ -k,l +n,m @@ TEXT
```

이를 *헝크 헤더*라고 합니다. "TEXT" 부분은 기본적으로 알파벳, 밑줄, 달러 기호로 시작하는 줄이며, 이는 GNU *diff -p* 출력이 사용하는 것과 일치합니다. 하지만 이 기본 선택은 일부 내용에는 적합하지 않으므로 사용자 정의 패턴으로 선택할 수 있습니다.

먼저 .gitattributes에서 경로에 `diff` 어트리뷰트를 할당합니다.

```text
*.tex   diff=tex
```

그런 다음 "diff.tex.xfuncname" 구성을 정의하여 헝크 헤더 "TEXT"로 나타내려는 줄과 일치하는 정규 표현식을 지정합니다. `$GIT_DIR/config` 파일(또는 `$HOME/.gitconfig` 파일)에 다음과 같은 섹션을 추가합니다.

```text
[diff "tex"]
        xfuncname = "^(\\\\(sub)*section\\{.*)$"
```

참고. 구성 파일 파서가 백슬래시를 한 단계 제거하므로 백슬래시를 두 번 써야 합니다. 위 패턴은 백슬래시로 시작하고 `sub`가 0번 이상 나온 뒤 `section`과 여는 중괄호가 이어지는 줄을 줄 끝까지 선택합니다.

이 작업을 더 쉽게 해 주는 몇 가지 내장 패턴이 있으며 `tex`도 그중 하나이므로, 구성 파일에 위 내용을 쓸 필요가 없습니다(그래도 `.gitattributes`를 통한 어트리뷰트 메커니즘으로 활성화해야 합니다). 다음 내장 패턴을 사용할 수 있습니다.

- `ada` Ada 언어의 소스 코드에 적합합니다.
- `bash` Bourne-Again SHell 언어의 소스 코드에 적합합니다. POSIX 셸 함수 정의의 상위 집합을 다룹니다.
- `bibtex` BibTeX로 작성된 참고 문헌 파일에 적합합니다.
- `cpp` C와 C++ 언어의 소스 코드에 적합합니다.
- `csharp` C# 언어의 소스 코드에 적합합니다.
- `css` CSS(cascading style sheets)에 적합합니다.
- `dts` 디바이스 트리(DTS) 파일에 적합합니다.
- `elixir` Elixir 언어의 소스 코드에 적합합니다.
- `fortran` Fortran 언어의 소스 코드에 적합합니다.
- `fountain` Fountain 문서에 적합합니다.
- `golang` Go 언어의 소스 코드에 적합합니다.
- `html` HTML/XHTML 문서에 적합합니다.
- `java` Java 언어의 소스 코드에 적합합니다.
- `kotlin` Kotlin 언어의 소스 코드에 적합합니다.
- `markdown` Markdown 문서에 적합합니다.
- `matlab` MATLAB과 Octave 언어의 소스 코드에 적합합니다.
- `objc` Objective-C 언어의 소스 코드에 적합합니다.
- `pascal` Pascal/Delphi 언어의 소스 코드에 적합합니다.
- `perl` Perl 언어의 소스 코드에 적합합니다.
- `php` PHP 언어의 소스 코드에 적합합니다.
- `python` Python 언어의 소스 코드에 적합합니다.
- `ruby` Ruby 언어의 소스 코드에 적합합니다.
- `rust` Rust 언어의 소스 코드에 적합합니다.
- `scheme` Scheme, Emacs Lisp, Common Lisp, Clojure를 비롯한 대부분의 Lisp 방언의 소스 코드에 적합합니다.
- `swift` Swift 언어의 소스 코드에 적합합니다.
- `tex` LaTeX 문서의 소스 코드에 적합합니다.

#### 단어 diff 사용자 정의하기

"diff.\*.wordRegex" 구성 변수에 적절한 정규 표현식을 지정하여 `git diff --word-diff`가 줄의 단어를 나누는 데 사용하는 규칙을 사용자 정의할 수 있습니다. 예를 들어 TeX에서는 백슬래시와 이어지는 글자들이 명령을 이루지만, 이런 명령 여러 개를 사이에 공백 없이 붙여 쓸 수 있습니다. 이들을 분리하려면 `$GIT_DIR/config` 파일(또는 `$HOME/.gitconfig` 파일)에 다음과 같은 정규 표현식을 사용합니다.

```text
[diff "tex"]
        wordRegex = "\\\\[a-zA-Z]+|[{}]|\\\\.|[^\\{}[:space:]]+"
```

이전 절에 나열된 모든 언어에 대해 내장 패턴이 제공됩니다.

#### 바이너리 파일의 텍스트 diff 수행하기

때로는 일부 바이너리 파일을 텍스트로 변환한 버전의 diff를 보는 것이 바람직합니다. 예를 들어 워드 프로세서 문서를 ASCII 텍스트 표현으로 변환하고 그 텍스트의 diff를 표시할 수 있습니다. 이 변환으로 일부 정보가 손실되지만, 결과 diff는 사람이 보기에 유용합니다(그러나 직접 적용할 수는 없습니다).

`textconv` 구성 옵션은 이런 변환을 수행할 프로그램을 정의하는 데 사용됩니다. 프로그램은 변환할 파일의 이름을 단일 인수로 받아 결과 텍스트를 표준 출력으로 내보내야 합니다.

예를 들어 바이너리 정보 대신 파일의 exif 정보의 diff를 표시하려면(exif 도구가 설치되어 있다고 가정) `$GIT_DIR/config` 파일(또는 `$HOME/.gitconfig` 파일)에 다음 섹션을 추가합니다.

```text
[diff "jpg"]
        textconv = exif
```

!!! note "Note"

    텍스트 변환은 일반적으로 단방향 변환입니다. 이 예에서는 실제 이미지 내용을 잃고 텍스트 데이터에만 초점을 맞춥니다. 따라서 textconv로 생성한 diff는 적용하기에 적합하지 *않습니다*. 이러한 이유로 `git diff`와 `git log` 계열 명령(즉, log, whatchanged, show)만 텍스트 변환을 수행합니다. `git format-patch`는 이런 출력을 절대 생성하지 않습니다. 바이너리 파일을 텍스트로 변환한 diff를 누군가에게 보내려면(예를 들어 변경한 내용을 빠르게 전달할 수 있어서), 별도로 생성해 평소 보내는 바이너리 diff에 *더해* 설명으로 보내야 합니다.

텍스트 변환은 특히 `git log -p`로 많은 변환을 수행할 때 느릴 수 있으므로, Git은 출력을 캐시하여 이후 diff에 사용하는 메커니즘을 제공합니다. 캐싱을 활성화하려면 diff 드라이버의 구성에서 "cachetextconv" 변수를 설정합니다. 예를 들면 다음과 같습니다.

```text
[diff "jpg"]
        textconv = exif
        cachetextconv = true
```

이렇게 하면 각 블롭에 "exif"를 실행한 결과가 무기한 캐시됩니다. diff 드라이버의 textconv 구성 변수를 변경하면 Git은 자동으로 캐시 항목을 무효화하고 textconv 필터를 다시 실행합니다. 캐시를 수동으로 무효화하려면(예: "exif" 버전이 업데이트되어 이제 더 나은 출력을 생성하는 경우) `git update-ref -d refs/notes/textconv/jpg`로 캐시를 수동으로 제거할 수 있습니다("jpg"는 위 예에서와 같이 diff 드라이버의 이름입니다).

#### textconv와 외부 diff 중에서 선택하기

저장소에 있는 바이너리 블롭이나 특수한 형식의 블롭 사이의 차이를 표시하려면 외부 diff 명령을 사용하거나, textconv로 diff할 수 있는 텍스트 형식으로 변환하는 방법 중에서 선택할 수 있습니다. 어떤 방법을 선택할지는 구체적인 상황에 따라 다릅니다.

외부 diff 명령을 사용할 때의 장점은 유연성입니다. 줄 단위 변경 사항을 찾아야 한다는 제약이 없고, 출력이 통합 diff(unified diff)와 비슷할 필요도 없습니다. 데이터 형식에 가장 적합한 방법으로 자유롭게 변경 사항을 찾아 보고할 수 있습니다.

이에 비해 textconv는 훨씬 제한적입니다. 사용자는 데이터를 줄 단위 텍스트 형식으로 변환하는 방법을 제공하고, Git은 일반적인 diff 도구를 사용하여 출력을 생성합니다. 이 방법을 선택할 때의 장점은 여러 가지입니다.

1. 사용 편의성. 직접 diff를 수행하는 것보다 바이너리를 텍스트로 변환하는 프로그램을 작성하는 편이 훨씬 간단한 경우가 많습니다. 많은 경우 기존 프로그램을 textconv 필터로 사용할 수 있습니다(예: exif, odt2txt).
2. Git diff 기능. 변환 단계만 직접 수행하면 색상 표시, 단어 diff, 병합의 결합 diff를 비롯한 Git의 많은 diff 기능을 그대로 활용할 수 있습니다.
3. 캐싱. textconv 캐싱은 `git log -p`를 실행할 때 발생하는 것과 같은 반복적인 diff의 속도를 높일 수 있습니다.

#### 파일을 바이너리로 표시하기

Git은 보통 내용의 시작 부분을 검사하여 블롭에 텍스트가 들어 있는지 바이너리 데이터가 들어 있는지 올바르게 추측합니다. 하지만 블롭의 뒷부분에 바이너리 데이터가 들어 있거나, 내용이 기술적으로는 텍스트 문자로 구성되어 있어도 사람이 읽을 수 없는 경우에는 이 판단을 재정의하고 싶을 수 있습니다. 예를 들어 많은 포스트스크립트 파일은 ASCII 문자만 담고 있지만 잡음이 많고 의미 없는 diff를 만들어 냅니다.

파일을 바이너리로 표시하는 가장 간단한 방법은 `.gitattributes` 파일에서 diff 어트리뷰트를 설정 해제하는 것입니다.

```text
*.ps -diff
```

그러면 Git은 일반 diff 대신 `Binary files differ`(또는 바이너리 패치가 활성화된 경우 바이너리 패치)를 생성합니다.

하지만 다른 diff 드라이버 어트리뷰트도 지정하고 싶을 수 있습니다. 예를 들어 사람이 볼 수 있도록 `textconv`로 포스트스크립트 파일을 ASCII 표현으로 변환하되, 그 외에는 바이너리 파일로 취급하고 싶을 수 있습니다. `-diff`와 `diff=ps` 어트리뷰트를 둘 다 지정할 수는 없습니다. 해결 방법은 `diff.*.binary` 구성 옵션을 사용하는 것입니다.

```text
[diff "ps"]
  textconv = ps2ascii
  binary = true
```

### 3-way 병합 수행하기

#### `merge`

`merge` 어트리뷰트는 `git merge`와 `git revert`, `git cherry-pick` 같은 다른 명령에서 파일 수준 병합이 필요할 때 파일의 세 버전을 병합하는 방식에 영향을 줍니다.

설정됨(Set)

:   내장 3-way 병합 드라이버를 사용하여 `RCS` 모음의 *merge* 명령과 비슷한 방식으로 내용을 병합합니다. 일반 텍스트 파일에 적합합니다.

설정 해제됨(Unset)

:   현재 브랜치의 버전을 임시 병합 결과로 삼고, 병합에 충돌이 있다고 선언합니다. 명확하게 정의된 병합 의미 체계가 없는 바이너리 파일에 적합합니다.

지정되지 않음(Unspecified)

:   기본적으로 `merge` 어트리뷰트가 설정된 경우와 같은 내장 3-way 병합 드라이버를 사용합니다. 하지만 `merge` 어트리뷰트가 지정되지 않은 경로에 사용할 다른 병합 드라이버를 `merge.default` 구성 변수로 지정할 수 있습니다.

문자열(String)

:   지정한 사용자 정의 병합 드라이버를 사용하여 3-way 병합을 수행합니다. "text" 드라이버를 요청하여 내장 3-way 병합 드라이버를 명시적으로 지정할 수 있고, "binary"로 내장된 "현재 브랜치 가져오기" 드라이버를 요청할 수 있습니다.

#### 내장 병합 드라이버

`merge` 어트리뷰트로 요청할 수 있는 몇 가지 내장 저수준 병합 드라이버가 정의되어 있습니다.

text

:   텍스트 파일을 위한 일반적인 3-way 파일 수준 병합입니다. 충돌한 영역은 충돌 마커 &lt;&lt;&lt;&lt;&lt;&lt;&lt;, `=======`, &gt;&gt;&gt;&gt;&gt;&gt;&gt;로 표시됩니다. 자신의 브랜치에 있는 버전은 `=======` 마커 앞에, 병합되는 브랜치의 버전은 `=======` 마커 뒤에 나타납니다.

binary

:   작업 트리에 자신의 브랜치 버전을 유지하되, 사용자가 정리할 수 있도록 경로를 충돌 상태로 남겨 둡니다.

union

:   텍스트 파일에 대해 3-way 파일 수준 병합을 실행하되, 충돌 마커를 남기는 대신 두 버전의 줄을 모두 가져옵니다. 추가된 줄이 결과 파일에 임의의 순서로 남는 경향이 있으므로 사용자가 결과를 확인해야 합니다. 이로 인한 영향을 이해하지 못한다면 사용하지 마세요.

#### 사용자 정의 병합 드라이버 정의하기

병합 드라이버의 정의는 `gitattributes` 파일이 아니라 `.git/config` 파일에서 이루어지므로, 엄밀히 말하면 이 매뉴얼 페이지는 이를 다루기에 적절한 곳이 아닙니다. 하지만…

사용자 정의 병합 드라이버 `filfre`를 정의하려면 `$GIT_DIR/config` 파일(또는 `$HOME/.gitconfig` 파일)에 다음과 같은 섹션을 추가합니다.

```text
[merge "filfre"]
        name = feel-free merge driver
        driver = filfre %O %A %B %L %P
        recursive = binary
```

`merge.*.name` 변수는 드라이버에 사람이 읽을 수 있는 이름을 부여합니다.

`merge.*.driver` 변수의 값은 공통 조상의 버전(`%O`), 현재 버전(`%A`), 다른 브랜치의 버전(`%B`)에 대해 실행할 명령을 구성하는 데 사용됩니다. 이 세 토큰은 명령줄이 만들어질 때 각 버전의 내용을 담은 임시 파일의 이름으로 바뀝니다. 또한 `%L`은 충돌 마커 크기로 바뀝니다(아래 참고).

병합 드라이버는 `%A`로 지정된 파일을 덮어써서 병합 결과를 남기고, 깔끔하게 병합했으면 0 상태로, 충돌이 있었으면 0이 아닌 상태로 종료해야 합니다. 드라이버가 비정상 종료하면(예: SEGV로 강제 종료됨) 128보다 큰 0이 아닌 상태로 종료해야 하며, 이 경우 병합은 실패가 됩니다(충돌이 생기는 것과는 다릅니다).

`merge.*.recursive` 변수는 공통 조상이 둘 이상일 때 공통 조상 간의 내부 병합을 위해 병합 드라이버가 호출되는 경우 어떤 다른 병합 드라이버를 사용할지 지정합니다. 지정하지 않으면 내부 병합과 최종 병합 모두에 해당 드라이버 자체를 사용합니다.

병합 드라이버는 자리표시자 `%P`를 통해 병합 결과가 저장될 경로 이름을 알 수 있습니다. 공통 조상, 로컬 헤드, 다른 헤드에 사용할 충돌 레이블은 각각 `%S`, `%X`, `%Y`를 사용하여 전달할 수 있습니다.

#### `conflict-marker-size`

이 어트리뷰트는 충돌이 발생한 병합에서 작업 트리 파일에 남는 충돌 마커의 길이를 제어합니다. 양의 정수만 의미 있는 효과가 있습니다.

예를 들어 `Documentation/git-merge.adoc` 파일을 병합하다가 충돌이 발생했을 때 병합 메커니즘이 (일반적인 7자 길이 대신) 훨씬 긴 충돌 마커를 남기도록 하려면 `.gitattributes`에 다음 줄을 사용할 수 있습니다.

```text
Documentation/git-merge.adoc    conflict-marker-size=32
```

### 공백 오류 검사하기

#### `whitespace`

`core.whitespace` 구성 변수를 사용하면 프로젝트의 모든 경로에 대해 *diff*와 *apply*가 무엇을 공백 오류로 간주할지 정의할 수 있습니다([git-config(1)](git-config.md) 참고). 이 어트리뷰트를 사용하면 경로별로 더 세밀하게 제어할 수 있습니다.

설정됨(Set)

:   Git이 아는 모든 유형의 잠재적 공백 오류를 알립니다. 탭 너비는 `core.whitespace` 구성 변수의 값에서 가져옵니다.

설정 해제됨(Unset)

:   아무것도 오류로 알리지 않습니다.

지정되지 않음(Unspecified)

:   `core.whitespace` 구성 변수의 값을 사용하여 무엇을 오류로 알릴지 결정합니다.

문자열(String)

:   알릴 일반적인 공백 문제를 `core.whitespace` 구성 변수와 같은 형식의 쉼표로 구분한 목록으로 지정합니다.

### 아카이브 만들기

#### `export-ignore`

`export-ignore` 어트리뷰트가 있는 파일과 디렉터리는 아카이브 파일에 추가되지 않습니다.

#### `export-subst`

파일에 `export-subst` 어트리뷰트가 설정되어 있으면 Git은 이 파일을 아카이브에 추가할 때 여러 자리표시자를 확장합니다. 확장은 커밋 ID를 사용할 수 있는지에 따라 달라집니다. 즉, [git-archive(1)](git-archive.md)에 커밋이나 태그 대신 트리를 지정했다면 치환이 이루어지지 않습니다. 자리표시자는 [git-log(1)](git-log.md)의 `--pretty=format:` 옵션과 같지만, 파일에서 `$Format:PLACEHOLDERS$`처럼 감싸야 합니다. 예를 들어 문자열 `$Format:%H$`는 커밋 해시로 바뀝니다. 다만 서비스 거부 공격을 피하기 위해 아카이브당 `%`(`describe`) 자리표시자는 하나만 확장됩니다.

### 객체 패킹하기

#### `delta`

`delta` 어트리뷰트가 false로 설정된 경로의 블롭에는 델타 압축을 시도하지 않습니다.

### GUI 도구에서 파일 보기

#### `encoding`

이 어트리뷰트의 값은 GUI 도구(예: [gitk(1)](gitk.md), [git-gui(1)](git-gui.md))가 해당 파일의 내용을 표시할 때 사용해야 하는 문자 인코딩을 지정합니다. 성능상의 이유로 [gitk(1)](gitk.md)는 옵션에서 파일별 인코딩을 수동으로 활성화하지 않는 한 이 어트리뷰트를 사용하지 않는다는 점에 유의하세요.

이 어트리뷰트가 설정되지 않았거나 값이 유효하지 않으면 `gui.encoding` 구성 변수의 값을 대신 사용합니다([git-config(1)](git-config.md) 참고).

## 매크로 어트리뷰트 사용하기

추적하는 바이너리 파일에는 줄 끝 변환이 적용되거나 텍스트 diff가 생성되는 것을 원하지 않을 것입니다. 그러려면 예를 들어 다음과 같이 지정해야 합니다.

```text
*.jpg -text -diff
```

하지만 어트리뷰트가 많으면 번거로울 수 있습니다. 매크로 어트리뷰트를 사용하면, 설정했을 때 다른 여러 어트리뷰트도 동시에 설정하거나 설정 해제하는 어트리뷰트를 정의할 수 있습니다. 시스템에는 내장 매크로 어트리뷰트 `binary`가 있습니다.

```text
*.jpg binary
```

"binary" 어트리뷰트를 설정하면 위와 같이 "text"와 "diff" 어트리뷰트도 설정 해제됩니다. 매크로 어트리뷰트는 "설정됨(Set)" 상태만 될 수 있지만, 설정하면 다른 어트리뷰트를 설정하거나 설정 해제하고, 심지어 다른 어트리뷰트를 "지정되지 않음(Unspecified)" 상태로 되돌리는 효과가 있을 수 있다는 점에 유의하세요.

## 매크로 어트리뷰트 정의하기

사용자 정의 매크로 어트리뷰트는 최상위 gitattributes 파일(`$GIT_DIR/info/attributes`, 작업 트리 최상위의 `.gitattributes` 파일, 또는 전역이나 시스템 전체 gitattributes 파일)에서만 정의할 수 있으며, 작업 트리 하위 디렉터리의 `.gitattributes` 파일에서는 정의할 수 없습니다. 내장 매크로 어트리뷰트 "binary"는 다음과 같습니다.

```text
[attr]binary -diff -merge -text
```

## 참고

Git은 작업 트리의 `.gitattributes` 파일에 접근할 때 심볼릭 링크를 따라가지 않습니다. 이렇게 하면 파일을 인덱스나 트리에서 접근할 때와 파일 시스템에서 접근할 때의 동작이 일관되게 유지됩니다.

## 예제

다음 세 개의 `gitattributes` 파일이 있다고 가정합니다.

```text
(in $GIT_DIR/info/attributes)

a*      foo !bar -baz

(in .gitattributes)
abc     foo bar baz

(in t/.gitattributes)
ab*     merge=filfre
abc     -foo -bar
*.c     frotz
```

경로 `t/abc`에 부여되는 어트리뷰트는 다음과 같이 계산됩니다.

1. Git은 `t/.gitattributes`(해당 경로와 같은 디렉터리에 있음)를 검사하여 첫 번째 줄이 일치함을 확인합니다. `merge` 어트리뷰트가 설정됩니다. 두 번째 줄도 일치함을 확인하고, `foo`와 `bar` 어트리뷰트가 설정 해제됩니다.
2. 그런 다음 `.gitattributes`(부모 디렉터리에 있음)를 검사하여 첫 번째 줄이 일치함을 확인합니다. 하지만 `t/.gitattributes` 파일이 이 경로에 `merge`, `foo`, `bar` 어트리뷰트를 어떻게 부여할지 이미 결정했으므로 `foo`와 `bar`를 설정 해제된 상태로 둡니다. `baz` 어트리뷰트가 설정됩니다.
3. 마지막으로 `$GIT_DIR/info/attributes`를 검사합니다. 이 파일은 트리 안의 설정을 재정의하는 데 사용됩니다. 첫 번째 줄이 일치하므로 `foo`가 설정되고, `bar`는 지정되지 않은 상태로 되돌아가며, `baz`는 설정 해제됩니다.

결과적으로 `t/abc`에 대한 어트리뷰트 할당은 다음과 같습니다.

```text
foo     set to true
bar     unspecified
baz     set to false
merge   set to string value "filfre"
frotz   unspecified
```

## 함께 보기

[git-check-attr(1)](git-check-attr.md).

## GIT

[git(1)](git.md) 모음의 일부입니다.
