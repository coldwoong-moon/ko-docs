<!-- 원문: https://docs.docker.com/reference/dockerfile/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# Dockerfile 레퍼런스

Docker는 Dockerfile의 지시어를 읽어 이미지를 자동으로 빌드할 수 있습니다. Dockerfile은 이미지를 조립하기 위해 사용자가 명령줄에서 호출할 수 있는 모든 명령을 담은 텍스트 문서입니다. 이 페이지에서는 Dockerfile에서 사용할 수 있는 명령을 설명합니다.

## 개요

Dockerfile은 다음 지시어를 지원합니다.

| 지시어 | 설명 |
| :--- | :--- |
| [`ADD`](#add) | 로컬이나 원격의 파일과 디렉터리를 추가합니다. |
| [`ARG`](#arg) | 빌드 시점 변수를 사용합니다. |
| [`CMD`](#cmd) | 기본 명령을 지정합니다. |
| [`COPY`](#copy) | 파일과 디렉터리를 복사합니다. |
| [`ENTRYPOINT`](#entrypoint) | 기본 실행 파일을 지정합니다. |
| [`ENV`](#env) | 환경 변수를 설정합니다. |
| [`EXPOSE`](#expose) | 애플리케이션이 수신 대기하는 포트를 기술합니다. |
| [`FROM`](#from) | 베이스 이미지로 새 빌드 단계를 만듭니다. |
| [`HEALTHCHECK`](#healthcheck) | 시작할 때 컨테이너의 상태를 확인합니다. |
| [`LABEL`](#label) | 이미지에 메타데이터를 추가합니다. |
| [`MAINTAINER`](#maintainer-deprecated) | 이미지의 작성자를 지정합니다. |
| [`ONBUILD`](#onbuild) | 이미지가 빌드에 사용될 때를 위한 지시어를 지정합니다. |
| [`RUN`](#run) | 빌드 명령을 실행합니다. |
| [`SHELL`](#shell) | 이미지의 기본 셸을 설정합니다. |
| [`STOPSIGNAL`](#stopsignal) | 컨테이너를 종료하기 위한 시스템 호출 시그널을 지정합니다. |
| [`USER`](#user) | 사용자 ID와 그룹 ID를 설정합니다. |
| [`VOLUME`](#volume) | 볼륨 마운트를 만듭니다. |
| [`WORKDIR`](#workdir) | 작업 디렉터리를 바꿉니다. |

## 형식

Dockerfile의 형식은 다음과 같습니다.

```dockerfile
# Comment
INSTRUCTION arguments
```

지시어는 대소문자를 구분하지 않습니다. 하지만 인수와 더 쉽게 구별하기 위해 대문자로 쓰는 것이 관례입니다.

Docker는 Dockerfile의 지시어를 순서대로 실행합니다. Dockerfile은 **`FROM` 지시어로 시작해야 합니다**. [파서 지시자](#parser-directives), [주석](#format), 전역 범위의 [ARG](#arg) 뒤에 올 수는 있습니다. `FROM` 지시어는 빌드의 출발점이 되는 베이스 이미지를 지정합니다. `FROM` 앞에는 Dockerfile의 `FROM` 줄에서 사용하는 인수를 선언하는 하나 이상의 `ARG` 지시어만 올 수 있습니다.

BuildKit은 유효한 [파서 지시자](#parser-directives)가 아닌 한 `#`으로 시작하는 줄을 주석으로 취급합니다. 줄의 다른 위치에 있는 `#` 표시는 인수로 취급합니다. 따라서 다음과 같은 문을 쓸 수 있습니다.

```dockerfile
# Comment
RUN echo 'we are running some # of cool things'
```

주석 줄은 Dockerfile 지시어가 실행되기 전에 제거됩니다. 다음 예의 주석은 셸이 `echo` 명령을 실행하기 전에 제거됩니다.

```dockerfile
RUN echo hello \
# comment
world
```

다음 예는 위와 동등합니다.

```dockerfile
RUN echo hello \
world
```

주석은 줄 연속 문자를 지원하지 않습니다.

!!! note "Note"

    **공백에 대한 참고**

    하위 호환성을 위해 주석(`#`)과 (`RUN` 같은) 지시어 앞의 공백은 무시되지만 권장되지 않습니다. 이런 경우 앞의 공백은 보존되지 않으므로 다음 예들은 동등합니다.

    ```dockerfile
            # this is a comment-line
        RUN echo hello
    RUN echo world
    ```

    ```dockerfile
    # this is a comment-line
    RUN echo hello
    RUN echo world
    ```

    하지만 지시어 인수의 공백은 무시되지 않습니다. 다음 예는 지정된 대로 앞의 공백을 포함해 `    hello    world`를 출력합니다.

    ```dockerfile
    RUN echo "\
         hello\
         world"
    ```

## 파서 지시자

파서 지시자는 선택 사항이며, Dockerfile에서 뒤따르는 줄이 처리되는 방식에 영향을 줍니다. 파서 지시자는 빌드에 레이어를 추가하지 않으며 빌드 단계로 표시되지도 않습니다. 파서 지시자는 `# directive=value` 형식의 특수한 유형의 주석으로 작성합니다. 하나의 지시자는 한 번만 사용할 수 있습니다.

다음 파서 지시자가 지원됩니다.

- [`syntax`](#syntax)
- [`escape`](#escape)
- [`check`](#check)(Dockerfile v1.8.0부터)

주석, 빈 줄, 빌더 지시어가 한 번 처리되고 나면 BuildKit은 더 이상 파서 지시자를 찾지 않습니다. 대신 파서 지시자 형식으로 된 것을 모두 주석으로 취급하고, 파서 지시자인지 검증하려고 하지 않습니다. 따라서 모든 파서 지시자는 Dockerfile의 맨 위에 있어야 합니다.

`syntax`나 `check` 같은 파서 지시자 키는 대소문자를 구분하지 않지만 관례적으로 소문자로 씁니다. 지시자의 값은 대소문자를 구분하며 지시자에 맞는 대소문자로 써야 합니다. 예를 들어 `#check=skip=jsonargsrecommended`는 유효하지 않습니다. 검사 이름은 소문자가 아니라 파스칼 케이스를 사용해야 하기 때문입니다. 파서 지시자 뒤에는 빈 줄을 넣는 것도 관례입니다. 파서 지시자에서는 줄 연속 문자가 지원되지 않습니다.

이런 규칙 때문에 다음 예는 모두 유효하지 않습니다.

줄 연속 때문에 유효하지 않은 예:

```dockerfile
# direc \
tive=value
```

두 번 나와서 유효하지 않은 예:

```dockerfile
# directive=value1
# directive=value2

FROM ImageName
```

빌더 지시어 뒤에 나와서 주석으로 취급되는 예:

```dockerfile
FROM ImageName
# directive=value
```

파서 지시자가 아닌 주석 뒤에 나와서 주석으로 취급되는 예:

```dockerfile
# About my dockerfile
# directive=value
FROM ImageName
```

다음 `unknowndirective`는 인식되지 않으므로 주석으로 취급됩니다. 알려진 `syntax` 지시자는 파서 지시자가 아닌 주석 뒤에 나오므로 주석으로 취급됩니다.

```dockerfile
# unknowndirective=value
# syntax=value
```

파서 지시자에는 줄바꿈이 아닌 공백을 쓸 수 있습니다. 따라서 다음 줄은 모두 똑같이 취급됩니다.

```dockerfile
#directive=value
# directive =value
#	directive= value
# directive = value
#	  dIrEcTiVe=value
```

### syntax

<a name="external-implementation-features"><!-- included for deep-links to old section --></a>

`syntax` 파서 지시자를 사용해 빌드에 사용할 Dockerfile 문법 버전을 선언합니다. 지정하지 않으면 BuildKit은 함께 들어 있는 버전의 Dockerfile 프런트엔드를 사용합니다. 문법 버전을 선언하면 BuildKit이나 Docker Engine을 업그레이드하지 않고도 최신 Dockerfile 버전을 자동으로 사용하거나, 사용자 지정 Dockerfile 구현을 사용할 수도 있습니다.

대부분의 사용자는 이 파서 지시자를 `docker/dockerfile:1`로 설정하는 것이 좋습니다. 그러면 BuildKit이 빌드 전에 Dockerfile 문법의 최신 안정 버전을 가져옵니다.

```dockerfile
# syntax=docker/dockerfile:1
```

파서 지시자의 동작 방식에 대한 자세한 내용은 [사용자 지정 Dockerfile 문법](../build/buildkit/frontend.md)을 참고하세요.

### escape

```dockerfile
# escape=\
```

또는

```dockerfile
# escape=`
```

`escape` 지시자는 Dockerfile에서 문자를 이스케이프하는 데 사용하는 문자를 설정합니다. 지정하지 않으면 기본 이스케이프 문자는 `\`입니다.

이스케이프 문자는 줄 안의 문자를 이스케이프하는 데도, 줄바꿈을 이스케이프하는 데도 사용됩니다. 덕분에 Dockerfile 지시어를 여러 줄에 걸쳐 쓸 수 있습니다. `escape` 파서 지시자가 Dockerfile에 있는지와 상관없이, `RUN` 명령에서는 줄 끝을 제외하고 이스케이프가 수행되지 않는다는 점에 유의하세요.

이스케이프 문자를 `` ` ``로 설정하는 것은 `\`가 디렉터리 경로 구분자인 `Windows`에서 특히 유용합니다. `` ` ``은 [Windows PowerShell](https://technet.microsoft.com/en-us/library/hh847755.aspx)과도 일관됩니다.

Windows에서 이유를 알기 어렵게 실패하는 다음 예를 살펴보세요. 두 번째 줄 끝의 두 번째 `\`는 첫 번째 `\`가 이스케이프하는 대상이 아니라 줄바꿈에 대한 이스케이프로 해석됩니다. 마찬가지로 세 번째 줄 끝의 `\`는, 실제로 지시어로 처리된다고 가정하면, 줄 연속으로 취급됩니다. 그 결과 이 Dockerfile의 두 번째 줄과 세 번째 줄은 하나의 지시어로 간주됩니다.

```dockerfile
FROM microsoft/nanoserver
COPY testfile.txt c:\\
RUN dir c:\
```

결과는 다음과 같습니다.

```console
PS E:\myproject> docker build -t cmd .

Sending build context to Docker daemon 3.072 kB
Step 1/2 : FROM microsoft/nanoserver
 ---> 22738ff49c6d
Step 2/2 : COPY testfile.txt c:\RUN dir c:
GetFileAttributesEx c:RUN: The system cannot find the file specified.
PS E:\myproject>
```

위 문제에 대한 해결책 하나는 `COPY` 지시어와 `dir`의 대상에 모두 `/`를 사용하는 것입니다. 하지만 이 문법은 Windows의 경로로는 자연스럽지 않아 좋게 봐도 혼란스럽고, Windows의 모든 명령이 `/`를 경로 구분자로 지원하지는 않으므로 나쁘게 보면 오류가 나기 쉽습니다.

`escape` 파서 지시자를 추가하면 다음 Dockerfile은 Windows의 파일 경로에 자연스러운 플랫폼 의미를 사용하면서 예상대로 성공합니다.

```dockerfile
# escape=`

FROM microsoft/nanoserver
COPY testfile.txt c:\
RUN dir c:\
```

결과는 다음과 같습니다.

```console
PS E:\myproject> docker build -t succeeds --no-cache=true .

Sending build context to Docker daemon 3.072 kB
Step 1/3 : FROM microsoft/nanoserver
 ---> 22738ff49c6d
Step 2/3 : COPY testfile.txt c:\
 ---> 96655de338de
Removing intermediate container 4db9acbb1682
Step 3/3 : RUN dir c:\
 ---> Running in a2c157f842f5
 Volume in drive C has no label.
 Volume Serial Number is 7E6D-E0F7

 Directory of c:\

10/05/2016  05:04 PM             1,894 License.txt
10/05/2016  02:22 PM    <DIR>          Program Files
10/05/2016  02:14 PM    <DIR>          Program Files (x86)
10/28/2016  11:18 AM                62 testfile.txt
10/28/2016  11:20 AM    <DIR>          Users
10/28/2016  11:20 AM    <DIR>          Windows
           2 File(s)          1,956 bytes
           4 Dir(s)  21,259,096,064 bytes free
 ---> 01c7f3bef04f
Removing intermediate container a2c157f842f5
Successfully built 01c7f3bef04f
PS E:\myproject>
```

### check

```dockerfile
# check=skip=<checks|all>
# check=error=<boolean>
```

`check` 지시자는 [빌드 검사](../build/checks.md)를 평가하는 방식을 구성하는 데 사용합니다. 기본적으로 모든 검사가 실행되고 실패는 경고로 취급됩니다.

`#check=skip=<check-name>`을 사용해 특정 검사를 비활성화할 수 있습니다. 건너뛸 검사를 여러 개 지정하려면 쉼표로 구분합니다.

```dockerfile
# check=skip=JSONArgsRecommended,StageNameCasing
```

모든 검사를 비활성화하려면 `#check=skip=all`을 사용합니다.

기본적으로 빌드 검사가 실패한 빌드는 경고가 있더라도 0 상태 코드로 종료됩니다. 경고가 있을 때 빌드가 실패하게 하려면 `#check=error=true`를 설정합니다.

```dockerfile
# check=error=true
```

!!! note "Note"

    `error=true` 옵션과 함께 `check` 지시자를 사용할 때는 [Dockerfile 문법](#syntax)을 특정 버전에 고정하기를 권장합니다. 그렇지 않으면 이후 버전에서 새 검사가 추가될 때 빌드가 실패하기 시작할 수 있습니다.

`skip` 옵션과 `error` 옵션을 결합하려면 세미콜론으로 구분합니다.

```dockerfile
# check=skip=JSONArgsRecommended;error=true
```

사용 가능한 모든 검사는 [빌드 검사 레퍼런스](build-checks/index.md)를 참고하세요. 사용 가능한 검사는 Dockerfile 문법 버전에 따라 다르다는 점에 유의하세요. 가장 최신 검사를 받으려면 [`syntax`](#syntax) 지시자를 사용해 Dockerfile 문법 버전을 최신 안정 버전으로 지정하세요.

## 환경 치환

([`ENV` 문](#env)으로 선언한) 환경 변수는 특정 지시어에서 Dockerfile이 해석하는 변수로도 사용할 수 있습니다. 변수와 비슷한 문법을 문에 글자 그대로 포함할 수 있도록 이스케이프도 처리됩니다.

환경 변수는 Dockerfile에서 `$variable_name`이나 `${variable_name}`으로 표기합니다. 둘은 동등하게 취급되며, 중괄호 문법은 보통 `${foo}_bar`처럼 공백 없이 이어지는 변수 이름의 문제를 해결하는 데 사용합니다.

`${variable_name}` 문법은 아래에 명시된 몇 가지 표준 `bash` 수정자도 지원합니다.

- `${variable:-word}`는 `variable`이 설정되어 있고 비어 있지 않으면 결과가 그 값이 됨을 나타냅니다. `variable`이 설정되지 않았거나 비어 있으면 `word`가 결과가 됩니다.
- `${variable-word}`는 `variable`이 (비어 있더라도) 설정되어 있으면 결과가 그 값이 됨을 나타냅니다. `variable`이 설정되지 않았으면 `word`가 결과가 됩니다.
- `${variable:+word}`는 `variable`이 설정되어 있고 비어 있지 않으면 `word`가 결과가 되고, 그렇지 않으면 결과가 빈 문자열이 됨을 나타냅니다.
- `${variable+word}`는 `variable`이 (비어 있더라도) 설정되어 있으면 `word`가 결과가 되고, 그렇지 않으면 결과가 빈 문자열이 됨을 나타냅니다.

다음 변수 치환은 Dockerfile에서 `# syntax=docker/dockerfile-upstream:master` 문법 지시자를 사용할 때 Dockerfile 문법의 시험판 버전에서 지원됩니다.

- `${variable#pattern}`은 문자열의 시작부터 찾아 `variable`에서 `pattern`과 가장 짧게 일치하는 부분을 제거합니다.

    ```bash
    str=foobarbaz echo ${str#f*b}     # arbaz
    ```

- `${variable##pattern}`은 문자열의 시작부터 찾아 `variable`에서 `pattern`과 가장 길게 일치하는 부분을 제거합니다.

    ```bash
    str=foobarbaz echo ${str##f*b}    # az
    ```

- `${variable%pattern}`은 문자열의 끝부터 거꾸로 찾아 `variable`에서 `pattern`과 가장 짧게 일치하는 부분을 제거합니다.

    ```bash
    string=foobarbaz echo ${string%b*}    # foobar
    ```

- `${variable%%pattern}`은 문자열의 끝부터 거꾸로 찾아 `variable`에서 `pattern`과 가장 길게 일치하는 부분을 제거합니다.

    ```bash
    string=foobarbaz echo ${string%%b*}   # foo
    ```

- `${variable/pattern/replacement}`는 `variable`에서 처음 나오는 `pattern`을 `replacement`로 바꿉니다.

    ```bash
    string=foobarbaz echo ${string/ba/fo}  # fooforbaz
    ```

- `${variable//pattern/replacement}`는 `variable`에서 나오는 모든 `pattern`을 `replacement`로 바꿉니다.

    ```bash
    string=foobarbaz echo ${string//ba/fo}  # fooforfoz
    ```

모든 경우에 `word`는 추가 환경 변수를 포함해 어떤 문자열이든 될 수 있습니다.

`pattern`은 글롭 패턴이며, `?`는 임의의 문자 하나와 일치하고 `*`는 (0개를 포함해) 임의 개수의 문자와 일치합니다. 글자 그대로의 `?`와 `*`에 일치시키려면 백슬래시 이스케이프 `\?`와 `\*`를 사용합니다.

변수 앞에 `\`를 추가하면 변수 이름 전체를 이스케이프할 수 있습니다. 예를 들어 `\$foo`나 `\${foo}`는 각각 리터럴 `$foo`와 `${foo}`로 변환됩니다.

예(파싱된 표현은 `#` 뒤에 표시):

```dockerfile
FROM busybox
ENV FOO=/bar
WORKDIR ${FOO}   # WORKDIR /bar
ADD . $FOO       # ADD . /bar
COPY \$FOO /quux # COPY $FOO /quux
```

환경 변수는 Dockerfile의 다음 지시어에서 지원됩니다.

- `ADD`
- `COPY`
- `ENV`
- `EXPOSE`
- `FROM`
- `LABEL`
- `STOPSIGNAL`
- `USER`
- `VOLUME`
- `WORKDIR`
- `ONBUILD`(위의 지원되는 지시어 가운데 하나와 결합할 때)

`RUN`, `CMD`, `ENTRYPOINT` 지시어에서도 환경 변수를 사용할 수 있지만, 이런 경우 변수 치환은 빌더가 아니라 명령 셸이 처리합니다. exec 형식을 사용하는 지시어는 명령 셸을 자동으로 호출하지 않는다는 점에 유의하세요. [변수 치환](#variable-substitution)을 참고하세요.

환경 변수 치환은 지시어 전체에서 각 변수에 같은 값을 사용합니다. 변수의 값을 바꾸면 뒤따르는 지시어에서만 적용됩니다. 다음 예를 살펴보세요.

```dockerfile
ENV abc=hello
ENV abc=bye def=$abc
ENV ghi=$abc
```

- `def`의 값은 `hello`가 됩니다.
- `ghi`의 값은 `bye`가 됩니다.

## .dockerignore 파일

`.dockerignore` 파일을 사용하면 빌드 컨텍스트에서 파일과 디렉터리를 제외할 수 있습니다. 자세한 내용은 [.dockerignore 파일](../build/concepts/context.md#dockerignore-files)을 참고하세요.

## 셸 형식과 exec 형식

`RUN`, `CMD`, `ENTRYPOINT` 지시어에는 모두 두 가지 형식이 있습니다.

- `INSTRUCTION ["executable","param1","param2"]`(exec 형식)
- `INSTRUCTION command param1 param2`(셸 형식)

exec 형식을 사용하면 셸이 문자열을 변형하는 일을 피하고, 특정 명령 셸이나 다른 어떤 실행 파일로든 명령을 호출할 수 있습니다. exec 형식은 배열의 각 요소가 명령, 플래그, 인수인 JSON 배열 문법을 사용합니다.

셸 형식은 더 느슨하며 사용 편의성, 유연성, 가독성을 강조합니다. 셸 형식은 자동으로 명령 셸을 사용하지만 exec 형식은 그렇지 않습니다.

### exec 형식

exec 형식은 JSON 배열로 파싱되므로 단어를 작은따옴표(')가 아니라 큰따옴표(")로 묶어야 합니다.

```dockerfile
ENTRYPOINT ["/bin/bash", "-c", "echo hello"]
```

exec 형식은 `ENTRYPOINT` 지시어를 지정하고, 런타임에 재정의할 수 있는 기본 인수를 설정하는 `CMD`와 결합할 때 가장 적합합니다. 자세한 내용은 [ENTRYPOINT](#entrypoint)를 참고하세요.

#### 변수 치환

exec 형식을 사용하면 명령 셸이 자동으로 호출되지 않습니다. 즉 변수 치환 같은 일반적인 셸 처리가 일어나지 않습니다. 예를 들어 `RUN [ "echo", "$HOME" ]`은 `$HOME`에 대한 변수 치환을 처리하지 않습니다.

셸 처리를 원한다면 셸 형식을 사용하거나, `RUN [ "sh", "-c", "echo $HOME" ]`처럼 exec 형식으로 셸을 직접 실행하세요. exec 형식으로 셸을 직접 실행하면 셸 형식의 경우와 마찬가지로 환경 변수 치환을 하는 것은 빌더가 아니라 셸입니다.

#### 백슬래시

exec 형식에서는 백슬래시를 이스케이프해야 합니다. 백슬래시가 경로 구분자인 Windows에서 특히 중요합니다. 그렇지 않으면 다음 줄은 유효한 JSON이 아니므로 셸 형식으로 취급되어 예기치 않은 방식으로 실패합니다.

```dockerfile
RUN ["c:\windows\system32\tasklist.exe"]
```

이 예의 올바른 문법은 다음과 같습니다.

```dockerfile
RUN ["c:\\windows\\system32\\tasklist.exe"]
```

### 셸 형식

exec 형식과 달리 셸 형식을 사용하는 지시어는 항상 명령 셸을 사용합니다. 셸 형식은 JSON 배열 형식을 사용하지 않고 일반 문자열을 사용합니다. 셸 형식 문자열에서는 [이스케이프 문자](#escape)(기본값은 백슬래시)로 줄바꿈을 이스케이프해 하나의 지시어를 다음 줄로 이어 갈 수 있습니다. 명령을 여러 줄로 나눌 수 있으므로 긴 명령에 사용하기가 더 쉽습니다. 예를 들어 다음 두 줄을 살펴보세요.

```dockerfile
RUN source $HOME/.bashrc && \
echo $HOME
```

이 줄들은 다음 한 줄과 동등합니다.

```dockerfile
RUN source $HOME/.bashrc && echo $HOME
```

셸 형식에서 heredoc을 사용해 지원되는 명령을 나눌 수도 있습니다.

```dockerfile
RUN <<EOF
  source $HOME/.bashrc
  echo $HOME
EOF
```

heredoc에 대한 자세한 내용은 [Here-document](#here-documents)를 참고하세요.

### 다른 셸 사용하기

`SHELL` 명령을 사용해 기본 셸을 바꿀 수 있습니다. 예를 들면 다음과 같습니다.

```dockerfile
SHELL ["/bin/bash", "-c"]
RUN echo hello
```

자세한 내용은 [SHELL](#shell)을 참고하세요.

## FROM

```dockerfile
FROM [--platform=<platform>] <image> [AS <name>]
```

또는

```dockerfile
FROM [--platform=<platform>] <image>[:<tag>] [AS <name>]
```

또는

```dockerfile
FROM [--platform=<platform>] <image>[@<digest>] [AS <name>]
```

`FROM` 지시어는 새 빌드 단계를 초기화하고 뒤따르는 지시어의 베이스 이미지를 설정합니다. 따라서 유효한 Dockerfile은 `FROM` 지시어로 시작해야 합니다. 이미지는 유효한 이미지면 무엇이든 됩니다.

- `ARG`는 Dockerfile에서 `FROM` 앞에 올 수 있는 유일한 지시어입니다. [ARG와 FROM의 상호 작용 이해하기](#understand-how-arg-and-from-interact)를 참고하세요.
- `FROM`은 하나의 Dockerfile 안에 여러 번 나올 수 있으며, 이를 통해 여러 이미지를 만들거나 한 빌드 단계를 다른 단계의 의존성으로 사용할 수 있습니다. 새 `FROM` 지시어마다 그 앞의 커밋이 출력한 마지막 이미지 ID를 적어 두면 됩니다. 각 `FROM` 지시어는 이전 지시어가 만든 상태를 모두 지웁니다.
- 선택적으로 `FROM` 지시어에 `AS name`을 추가해 새 빌드 단계에 이름을 붙일 수 있습니다. 이 이름은 뒤따르는 `FROM <name>`, [`COPY --from=<name>`](#copy---from), [`RUN --mount=type=bind,from=<name>`](#run---mounttypebind) 지시어에서 이 단계에서 빌드된 이미지를 참조하는 데 사용할 수 있습니다.

    이전 빌드 단계를 뒤따르는 단계의 베이스로 사용하는 것은 공통 베이스 환경을 공유하는 흔한 패턴입니다.

    ```dockerfile
    FROM ubuntu AS base
    RUN apt-get update && apt-get install -y shared-tooling

    FROM base AS dev
    RUN apt-get install -y dev-tooling

    FROM base AS prod
    COPY --from=build /app /app
    ```

- `tag`나 `digest` 값은 선택 사항입니다. 둘 다 생략하면 빌더는 기본적으로 `latest` 태그를 가정합니다. `tag` 값을 찾을 수 없으면 빌더가 오류를 반환합니다.

`FROM`이 다중 플랫폼 이미지를 참조하는 경우 선택적 `--platform` 플래그를 사용해 이미지의 플랫폼을 지정할 수 있습니다. 예를 들면 `linux/amd64`, `linux/arm64`, `windows/amd64`입니다. 기본적으로 빌드 요청의 대상 플랫폼을 사용합니다. 이 플래그의 값에 전역 빌드 인수를 사용할 수 있습니다. 예를 들어 [자동 플랫폼 ARG](#automatic-platform-args-in-the-global-scope)를 사용하면 단계를 네이티브 빌드 플랫폼으로 강제하고(`--platform=$BUILDPLATFORM`) 그 단계 안에서 대상 플랫폼으로 크로스 컴파일할 수 있습니다.

### FROM --reset

!!! note "Note"

    안정 버전 문법에서는 아직 사용할 수 없습니다. [`docker/dockerfile:1-labs`](#syntax) 버전을 사용하세요.

```dockerfile
FROM --reset=<field>[,<field>...] <image> [AS <name>]
```

`--reset` 플래그는 베이스 이미지에서 상속된 구성을 지워, 베이스 이미지가 바뀌어도 빌드의 이 부분에 영향을 주지 않게 합니다. 베이스 이미지는 이미지일 수도 있고 다른 빌드 단계일 수도 있습니다. 이 플래그는 반복해서 사용할 수 있으며, 그 값은 빌드 인수로 확장되지 않습니다. 다음 필드를 재설정할 수 있습니다.

| 필드 | 효과 |
|---|---|
| `cmd` | 기본 명령을 제거합니다. |
| `entrypoint` | 진입점을 제거합니다. |
| `env` | [`ENV --unset`](#env---unset)처럼 환경 변수를 제거합니다. Linux에서는 기본 `PATH`가 다시 설정됩니다. |
| `expose` | 노출된 포트를 제거합니다. |
| `healthcheck` | 상태 확인을 제거합니다. |
| `label` | 레이블을 제거합니다. |
| `onbuild` | 베이스 이미지의 [`ONBUILD`](#onbuild) 트리거를 건너뜁니다. |
| `shell` | 기본 셸을 복원합니다. |
| `stopsignal` | 중지 시그널을 제거합니다. |
| `user` | 기본 사용자를 복원합니다. |
| `volume` | 볼륨을 제거합니다. |
| `workdir` | 기본 작업 디렉터리(`/`)를 복원합니다. |
| `all` | 위의 모든 필드와 이후 버전에서 추가될 필드를 재설정합니다. |

```dockerfile
# syntax=docker/dockerfile:1-labs
FROM --reset=onbuild,volume,label postgres
LABEL org.opencontainers.image.title="my-postgres"
```

### ARG와 FROM의 상호 작용 이해하기

`FROM` 지시어는 첫 번째 `FROM` 앞에 나오는 `ARG` 지시어로 선언한 변수를 지원합니다.

```dockerfile
ARG  CODE_VERSION=latest
FROM base:${CODE_VERSION}
CMD  /code/run-app

FROM extras:${CODE_VERSION}
CMD  /code/run-extras
```

`FROM` 앞에서 선언한 `ARG`는 빌드 단계 밖에 있으므로 `FROM` 뒤의 어떤 지시어에서도 사용할 수 없습니다. 첫 번째 `FROM` 앞에서 선언한 `ARG`의 기본값을 사용하려면 빌드 단계 안에서 값 없이 `ARG` 지시어를 사용합니다.

```dockerfile
ARG VERSION=latest
FROM busybox:$VERSION
ARG VERSION
RUN echo $VERSION > image_version
```

## RUN

`RUN` 지시어는 명령을 실행해 현재 이미지 위에 새 레이어를 만듭니다. 추가된 레이어는 Dockerfile의 다음 단계에서 사용됩니다. `RUN`에는 두 가지 형식이 있습니다.

```dockerfile
# Shell form:
RUN [OPTIONS] <command> ...
# Exec form:
RUN [OPTIONS] [ "<command>", ... ]
```

두 형식의 차이에 대한 자세한 내용은 [셸 형식과 exec 형식](#shell-and-exec-form)을 참고하세요.

셸 형식이 가장 흔히 사용되며, 줄바꿈 [이스케이프](#escape)나 [heredoc](#here-documents)을 사용해 긴 지시어를 여러 줄로 나눌 수 있습니다.

```dockerfile
RUN <<EOF
apt-get update
apt-get install -y curl
EOF
```

`RUN` 지시어에 사용할 수 있는 `[OPTIONS]`는 다음과 같습니다.

| 옵션                          | 최소 Dockerfile 버전 |
|---------------------------------|----------------------------|
| [`--device`](#run---device)     | 1.27                       |
| [`--mount`](#run---mount)       | 1.2                        |
| [`--network`](#run---network)   | 1.3                        |
| [`--security`](#run---security) | 1.20                       |

### RUN 지시어의 캐시 무효화

`RUN` 지시어의 캐시는 다음 빌드에서 자동으로 무효화되지 않습니다. `RUN apt-get dist-upgrade -y` 같은 지시어의 캐시는 다음 빌드에서 재사용됩니다. `RUN` 지시어의 캐시는 `docker build --no-cache`처럼 `--no-cache` 플래그를 사용해 무효화할 수 있습니다.

자세한 내용은 [Dockerfile 모범 사례 가이드](../build/building/best-practices.md)를 참고하세요.

`RUN` 지시어의 캐시는 [`ADD`](#add) 지시어와 [`COPY`](#copy) 지시어로 무효화될 수 있습니다.

### RUN --device {#run---device}

!!! note "Note"

    이 옵션에는 BuildKit 0.20.0 이상이 필요합니다.

```dockerfile
RUN --device=name,[required]
```

`RUN --device`를 사용하면 빌드 단계에서 사용할 [CDI 장치](https://github.com/moby/buildkit/blob/master/docs/cdi.md)를 빌드가 요청할 수 있습니다.

!!! warning "Warning"

    `--device`의 사용은 `device` 권한(entitlement)으로 보호됩니다. buildkitd 데몬을 시작할 때 `--allow-insecure-entitlement device` 플래그나 [buildkitd 구성](https://github.com/moby/buildkit/blob/master/docs/buildkitd.toml.md)으로 활성화해야 하고, 빌드 요청에서도 [`--allow device` 플래그](https://docs.docker.com/engine/reference/commandline/buildx_build/#allow)로 활성화해야 합니다.

장치 `name`은 BuildKit에 등록된 CDI 명세에서 제공됩니다.

다음 예에서는 `vendor1.com/device` 벤더의 CDI 명세에 여러 장치가 등록되어 있습니다.

```yaml
cdiVersion: "0.6.0"
kind: "vendor1.com/device"
devices:
  - name: foo
    containerEdits:
      env:
        - FOO=injected
  - name: bar
    annotations:
      org.mobyproject.buildkit.device.class: class1
    containerEdits:
      env:
        - BAR=injected
  - name: baz
    annotations:
      org.mobyproject.buildkit.device.class: class1
    containerEdits:
      env:
        - BAZ=injected
  - name: qux
    annotations:
      org.mobyproject.buildkit.device.class: class2
    containerEdits:
      env:
        - QUX=injected
annotations:
  org.mobyproject.buildkit.device.autoallow: true
```

장치 이름 형식은 유연하며, 여러 장치 구성을 지원하기 위해 다양한 패턴을 받아들입니다.

* `vendor1.com/device`: 이 벤더에서 발견된 첫 번째 장치를 요청합니다.
* `vendor1.com/device=foo`: 특정 장치를 요청합니다.
* `vendor1.com/device=*`: 이 벤더의 모든 장치를 요청합니다.
* `class1`: `org.mobyproject.buildkit.device.class` 애너테이션으로 장치를 요청합니다.

!!! note "Note"

    애너테이션은 CDI 명세 0.6.0부터 지원됩니다.

!!! note "Note"

    CDI 명세에 등록된 모든 장치를 자동으로 허용하려면 `org.mobyproject.buildkit.device.autoallow` 애너테이션을 설정할 수 있습니다. 특정 장치에만 이 애너테이션을 설정할 수도 있습니다.

#### 예: CUDA 기반 LLaMA 추론

이 예에서는 `--device` 플래그를 사용해 CDI를 통해 NVIDIA GPU 장치로 `llama.cpp` 추론을 실행합니다.

```dockerfile
# syntax=docker/dockerfile:1

FROM scratch AS model
ADD https://huggingface.co/bartowski/Llama-3.2-1B-Instruct-GGUF/resolve/main/Llama-3.2-1B-Instruct-Q4_K_M.gguf /model.gguf

FROM scratch AS prompt
COPY <<EOF prompt.txt
Q: Generate  a list of 10 unique biggest countries by population in JSON with their estimated poulation in 1900 and 2024. Answer only newline formatted JSON with keys "country", "population_1900", "population_2024" with 10 items.
A:
[
    {

EOF

FROM ghcr.io/ggml-org/llama.cpp:full-cuda-b5124
RUN --device=nvidia.com/gpu=all \
    --mount=from=model,target=/models \
    --mount=from=prompt,target=/tmp \
    ./llama-cli -m /models/model.gguf -no-cnv -ngl 99 -f /tmp/prompt.txt
```

### RUN --mount {#run---mount}

```dockerfile
RUN --mount=[type=<TYPE>][,option=<value>[,option=<value>]...]
```

`RUN --mount`를 사용하면 빌드가 접근할 수 있는 파일 시스템 마운트를 만들 수 있습니다. 다음 용도로 사용할 수 있습니다.

- 호스트 파일 시스템이나 다른 빌드 단계에 대한 바인드 마운트 만들기
- 빌드 시크릿이나 ssh-agent 소켓에 접근하기
- 영속적인 패키지 관리 캐시를 사용해 빌드 속도 높이기

지원되는 마운트 유형은 다음과 같습니다.

| 유형 | 설명 |
| --- | --- |
| [`bind`](#run---mounttypebind)(기본값) | 컨텍스트 디렉터리를 (읽기 전용으로) 바인드 마운트합니다. |
| [`cache`](#run---mounttypecache) | 컴파일러와 패키지 관리자의 디렉터리를 캐시하기 위한 임시 디렉터리를 마운트합니다. |
| [`tmpfs`](#run---mounttypetmpfs) | 빌드 컨테이너에 `tmpfs`를 마운트합니다. |
| [`secret`](#run---mounttypesecret) | 비공개 키 같은 보안 파일을 이미지나 빌드 캐시에 넣지 않고 빌드 컨테이너가 접근할 수 있게 합니다. |
| [`ssh`](#run---mounttypessh) | 빌드 컨테이너가 SSH 에이전트를 통해 SSH 키에 접근할 수 있게 하며, 암호 구문을 지원합니다. |

### RUN --mount=type=bind {#run---mounttypebind}

이 마운트 유형을 사용하면 파일이나 디렉터리를 빌드 컨테이너에 바인딩할 수 있습니다. 바인드 마운트는 기본적으로 읽기 전용입니다.

| 옵션 | 설명 |
| --- | --- |
| `target`, `dst`, `destination`[^1] | 마운트 경로입니다. |
| `source` | `from` 안의 소스 경로입니다. 기본값은 `from`의 루트입니다. |
| `from` | 소스의 루트가 될 빌드 단계, 컨텍스트, 이미지 이름입니다. 기본값은 빌드 컨텍스트입니다. |
| `rw`,`readwrite` | 마운트에 쓰기를 허용합니다. 기록된 데이터는 `RUN` 지시어가 완료된 뒤 버려지며 이미지 레이어에 커밋되지 않습니다. |

### RUN --mount=type=cache {#run---mounttypecache}

이 마운트 유형을 사용하면 빌드 컨테이너가 컴파일러와 패키지 관리자의 디렉터리를 캐시할 수 있습니다.

| 옵션 | 설명 |
| --- | --- |
| `id` | 서로 다른 캐시를 구분하기 위한 선택적 ID입니다. 기본값은 `target`의 값입니다. |
| `target`, `dst`, `destination`[^1] | 마운트 경로입니다. |
| `ro`,`readonly` | 설정하면 읽기 전용입니다. |
| `sharing` | `shared`, `private`, `locked` 가운데 하나입니다. 기본값은 `shared`입니다. `shared` 캐시 마운트는 여러 작성자가 동시에 사용할 수 있습니다. `private`은 작성자가 여럿이면 새 마운트를 만듭니다. `locked`는 첫 번째 작성자가 마운트를 해제할 때까지 두 번째 작성자를 멈춥니다. |
| `from` | 캐시 마운트의 베이스로 사용할 빌드 단계, 컨텍스트, 이미지 이름입니다. 기본값은 빈 디렉터리입니다. |
| `source` | `from`에서 마운트할 하위 경로입니다. 기본값은 `from`의 루트입니다. |
| `mode` | 새 캐시 디렉터리의 8진수 파일 모드입니다. 기본값은 `0755`입니다. |
| `uid` | 새 캐시 디렉터리의 사용자 ID입니다. 기본값은 `0`입니다. |
| `gid` | 새 캐시 디렉터리의 그룹 ID입니다. 기본값은 `0`입니다. |

캐시 디렉터리의 내용은 지시어 캐시를 무효화하지 않고 빌더 호출 사이에 유지됩니다. 캐시 마운트는 성능을 개선하는 데만 사용해야 합니다. 다른 빌드가 파일을 덮어쓰거나 저장 공간이 더 필요할 때 GC가 정리할 수 있으므로, 빌드는 캐시 디렉터리의 내용이 무엇이든 동작해야 합니다.

!!! note "Note"

    캐시 마운트는 빌더의 로컬 저장소에 저장됩니다. [내보낸 빌드 캐시](../build/cache/backends/index.md)(`--cache-to`)에 포함되지 않으며 `--cache-from`으로 복원되지도 않습니다. 각 빌드가 새 빌더에서 실행되면(예: 작업마다 새 머신을 프로비저닝하는 CI 러너) 캐시 마운트는 빌드할 때마다 빈 상태로 시작합니다. GitHub Actions에서의 해결 방법은 [캐시 마운트](../build/ci/github-actions/cache.md#cache-mounts)를 참고하세요.

#### 예: Go 패키지 캐시하기

```dockerfile
# syntax=docker/dockerfile:1
FROM golang
RUN --mount=type=cache,target=/root/.cache/go-build \
  go build ...
```

#### 예: apt 패키지 캐시하기

```dockerfile
# syntax=docker/dockerfile:1
FROM ubuntu
RUN rm -f /etc/apt/apt.conf.d/docker-clean; echo 'Binary::apt::APT::Keep-Downloaded-Packages "true";' > /etc/apt/apt.conf.d/keep-cache
RUN --mount=type=cache,target=/var/cache/apt,sharing=locked \
  --mount=type=cache,target=/var/lib/apt,sharing=locked \
  apt-get update && apt-get --no-install-recommends install -y gcc
```

Apt는 데이터에 독점적으로 접근해야 하므로 캐시에 `sharing=locked` 옵션을 사용합니다. 이렇게 하면 같은 캐시 마운트를 사용하는 여러 병렬 빌드가 같은 캐시 파일에 동시에 접근하지 않고 서로를 기다립니다. 이 경우 각 빌드가 별도의 캐시 디렉터리를 만들게 하고 싶다면 `sharing=private`을 사용할 수도 있습니다.

### RUN --mount=type=tmpfs {#run---mounttypetmpfs}

이 마운트 유형을 사용하면 빌드 컨테이너에 `tmpfs`를 마운트할 수 있습니다.

| 옵션 | 설명 |
| --- | --- |
| `target`, `dst`, `destination`[^1] | 마운트 경로입니다. |
| `size` | 파일 시스템 크기의 상한을 지정합니다. |

### RUN --mount=type=secret {#run---mounttypesecret}

이 마운트 유형을 사용하면 토큰이나 비공개 키 같은 시크릿 값을 이미지에 넣지 않고 빌드 컨테이너가 접근할 수 있습니다.

기본적으로 시크릿은 파일로 마운트됩니다. `env` 옵션을 설정해 시크릿을 환경 변수로 마운트할 수도 있습니다.

| 옵션 | 설명 |
| --- | --- |
| `id` | 시크릿의 ID입니다. 기본값은 타깃 경로의 기본 이름입니다. |
| `target`, `dst`, `destination` | 시크릿을 지정한 경로에 마운트합니다. 설정하지 않았고 `env`도 설정하지 않았으면 기본값은 `/run/secrets/` + `id`입니다. |
| `env` | 시크릿을 파일 대신, 또는 파일과 함께 환경 변수에 마운트합니다. (Dockerfile v1.10.0부터) |
| `required` | `true`로 설정하면 시크릿을 사용할 수 없을 때 지시어가 오류를 냅니다. 기본값은 `false`입니다. |
| `mode` | 시크릿 파일의 8진수 파일 모드입니다. 기본값은 `0400`입니다. |
| `uid` | 시크릿 파일의 사용자 ID입니다. 기본값은 `0`입니다. |
| `gid` | 시크릿 파일의 그룹 ID입니다. 기본값은 `0`입니다. |

!!! note "Note"

    Windows 컨테이너에서는 시크릿이 단일 파일의 읽기 전용 바인드 마운트로 전달됩니다(`tmpfs`가 없습니다). 기본 `/run/secrets/` 위치가 없으므로 `--mount=type=secret,id=mysecret,target=C:/path/to/secret`처럼 `target`을 명시해야 합니다. 타깃에는 슬래시를 사용하세요. 그렇지 않으면 Dockerfile 이스케이프 문자(기본값 `\`)가 파싱 중에 백슬래시를 소비합니다. `mode`, `uid`, `gid` 옵션은 Windows에서 지원되지 않으며 무시됩니다. 시크릿은 (명시적 ACL을 통해) SYSTEM, Administrators 그룹, BuildKit 데몬 계정으로 제한된 임시 파일에 기록되었다가 단계가 끝나면 제거됩니다. 평문으로 기록되므로 저장 데이터 암호화를 위해 BitLocker 사용을 고려하세요. 파일 권한이 컨테이너의 기본 사용자에게 부여되지 않으므로, 시크릿을 읽으려면 `RUN` 단계를 관리자로 실행해야 합니다(예: `USER ContainerAdministrator`). 시크릿 값은 이미지에 남지 않습니다. 하지만 결과 레이어의 `target` 경로에 빈 자리 표시자 디렉터리가 남을 수 있으며, 이는 Windows 바인드 마운트의 고유한 특성입니다.

#### 예: S3에 접근하기

```dockerfile
# syntax=docker/dockerfile:1
FROM python:3
RUN pip install awscli
RUN --mount=type=secret,id=aws,target=/root/.aws/credentials \
  aws s3 cp s3://... ...
```

```console
$ docker buildx build --secret id=aws,src=$HOME/.aws/credentials .
```

#### 예: 환경 변수로 마운트하기

다음 예는 시크릿 `API_KEY`를 받아 같은 이름의 환경 변수로 마운트합니다.

```dockerfile
# syntax=docker/dockerfile:1
FROM alpine
RUN --mount=type=secret,id=API_KEY,env=API_KEY \
    some-command --token-from-env $API_KEY
```

빌드 환경에 `API_KEY` 환경 변수가 설정되어 있다고 가정하면 다음 명령으로 빌드할 수 있습니다.

```console
$ docker buildx build --secret id=API_KEY .
```

### RUN --mount=type=ssh {#run---mounttypessh}

이 마운트 유형을 사용하면 빌드 컨테이너가 SSH 에이전트를 통해 SSH 키에 접근할 수 있으며, 암호 구문을 지원합니다.

| 옵션 | 설명 |
| --- | --- |
| `id` | SSH 에이전트 소켓이나 키의 ID입니다. 기본값은 "default"입니다. |
| `target`, `dst`, `destination` | SSH 에이전트 소켓 경로입니다. 기본값은 `/run/buildkit/ssh_agent.${N}`입니다. |
| `required` | `true`로 설정하면 키를 사용할 수 없을 때 지시어가 오류를 냅니다. 기본값은 `false`입니다. |
| `mode` | 소켓의 8진수 파일 모드입니다. 기본값은 `0600`입니다. |
| `uid` | 소켓의 사용자 ID입니다. 기본값은 `0`입니다. |
| `gid` | 소켓의 그룹 ID입니다. 기본값은 `0`입니다. |

#### 예: GitLab에 접근하기

```dockerfile
# syntax=docker/dockerfile:1
FROM alpine
RUN apk add --no-cache openssh-client
RUN mkdir -p -m 0700 ~/.ssh && ssh-keyscan gitlab.com >> ~/.ssh/known_hosts
RUN --mount=type=ssh \
  ssh -q -T git@gitlab.com 2>&1 | tee /hello
# "Welcome to GitLab, @GITLAB_USERNAME_ASSOCIATED_WITH_SSHKEY" should be printed here
# with the type of build progress is defined as `plain`.
```

```console
$ eval $(ssh-agent)
$ ssh-add ~/.ssh/id_rsa
(Input your passphrase here)
$ docker buildx build --ssh default=$SSH_AUTH_SOCK .
```

`$SSH_AUTH_SOCK` 대신 호스트에 있는 `*.pem` 파일의 경로를 직접 지정할 수도 있습니다. 하지만 암호 구문이 있는 pem 파일은 지원되지 않습니다.

### RUN --network {#run---network}

```dockerfile
RUN --network=<TYPE>
```

`RUN --network`를 사용하면 명령이 실행되는 네트워킹 환경을 제어할 수 있습니다.

지원되는 네트워크 유형은 다음과 같습니다.

| 유형 | 설명 |
| --- | --- |
| [`default`](#run---networkdefault)(기본값) | 기본 네트워크에서 실행합니다. |
| [`none`](#run---networknone) | 네트워크 접근 없이 실행합니다. |
| [`host`](#run---networkhost) | 호스트의 네트워크 환경에서 실행합니다. |

### RUN --network=default {#run---networkdefault}

플래그를 아예 제공하지 않는 것과 동등하며, 명령은 빌드의 기본 네트워크에서 실행됩니다.

### RUN --network=none {#run---networknone}

명령이 네트워크 접근 없이 실행됩니다(`lo`는 여전히 사용할 수 있지만 이 프로세스로 격리됩니다).

#### 예: 외부 영향 격리하기

```dockerfile
# syntax=docker/dockerfile:1
FROM python:3.6
ADD mypackage.tgz wheels/
RUN --network=none pip install --find-links wheels mypackage
```

`pip`는 tar 파일에 제공된 패키지만 설치할 수 있으며, 이 tar 파일은 앞선 빌드 단계에서 제어할 수 있습니다.

### RUN --network=host {#run---networkhost}

명령이 호스트의 네트워크 환경에서 실행됩니다(`docker build --network=host`와 비슷하지만 지시어별로 적용됩니다).

!!! warning "Warning"

    `--network=host`의 사용은 `network.host` 권한(entitlement)으로 보호됩니다. buildkitd 데몬을 시작할 때 `--allow-insecure-entitlement network.host` 플래그나 [buildkitd 구성](https://github.com/moby/buildkit/blob/master/docs/buildkitd.toml.md)으로 활성화해야 하고, 빌드 요청에서도 [`--allow network.host` 플래그](https://docs.docker.com/engine/reference/commandline/buildx_build/#allow)로 활성화해야 합니다.

### RUN --security {#run---security}

```dockerfile
RUN --security=<sandbox|insecure>
```

기본 보안 모드는 `sandbox`입니다. `--security=insecure`를 사용하면 빌더가 샌드박스 없이 안전하지 않은 모드로 명령을 실행하므로, 상승된 권한이 필요한 흐름(예: containerd)을 실행할 수 있습니다. 이는 `docker run --privileged`를 실행하는 것과 동등합니다.

!!! warning "Warning"

    이 기능을 사용하려면 `security.insecure` 권한(entitlement)을 활성화해야 합니다. buildkitd 데몬을 시작할 때 `--allow-insecure-entitlement security.insecure` 플래그나 [buildkitd 구성](https://github.com/moby/buildkit/blob/master/docs/buildkitd.toml.md)으로, 빌드 요청에서는 [`--allow security.insecure` 플래그](https://docs.docker.com/engine/reference/commandline/buildx_build/#allow)로 활성화합니다.

기본 샌드박스 모드는 `--security=sandbox`로 활성화할 수 있지만 아무 효과가 없습니다.

#### 예: 권한 확인하기

```dockerfile
# syntax=docker/dockerfile:1
FROM ubuntu
RUN --security=insecure cat /proc/self/status | grep CapEff
```

```text
#84 0.093 CapEff:	0000003fffffffff
```

## CMD

`CMD` 지시어는 이미지로 컨테이너를 실행할 때 실행할 명령을 설정합니다.

[셸 형식이나 exec 형식](#shell-and-exec-form)으로 `CMD` 지시어를 지정할 수 있습니다.

- `CMD ["executable","param1","param2"]`(exec 형식)
- `CMD ["param1","param2"]`(exec 형식, `ENTRYPOINT`의 기본 매개변수)
- `CMD command param1 param2`(셸 형식)

Dockerfile에는 `CMD` 지시어가 하나만 있을 수 있습니다. `CMD`를 둘 이상 나열하면 마지막 것만 적용됩니다.

`CMD`의 목적은 실행되는 컨테이너에 기본값을 제공하는 것입니다. 이 기본값에는 실행 파일이 포함될 수도 있고, 실행 파일을 생략할 수도 있습니다. 생략하는 경우 `ENTRYPOINT` 지시어도 지정해야 합니다.

컨테이너가 매번 같은 실행 파일을 실행하게 하려면 `ENTRYPOINT`를 `CMD`와 함께 사용하는 방법을 고려해야 합니다. [`ENTRYPOINT`](#entrypoint)를 참고하세요. 사용자가 `docker run`에 인수를 지정하면 `CMD`에 지정된 기본값을 재정의하지만, 기본 `ENTRYPOINT`는 그대로 사용합니다.

`CMD`로 `ENTRYPOINT` 지시어의 기본 인수를 제공한다면 `CMD`와 `ENTRYPOINT` 지시어를 둘 다 [exec 형식](#exec-form)으로 지정해야 합니다.

!!! note "Note"

    `RUN`과 `CMD`를 혼동하지 마세요. `RUN`은 실제로 명령을 실행하고 결과를 커밋합니다. `CMD`는 빌드 시점에 아무것도 실행하지 않고 이미지에서 실행하려는 명령을 지정합니다.

## LABEL

```dockerfile
LABEL <key>=<value> [<key>=<value>...]
```

`LABEL` 지시어는 이미지에 메타데이터를 추가합니다. `LABEL`은 키-값 쌍입니다. `LABEL` 값에 공백을 포함하려면 명령줄 파싱에서와 같이 따옴표와 백슬래시를 사용합니다. 몇 가지 사용 예는 다음과 같습니다.

```dockerfile
LABEL "com.example.vendor"="ACME Incorporated"
LABEL com.example.label-with-value="foo"
LABEL version="1.0"
LABEL description="This text illustrates \
that label-values can span multiple lines."
```

이미지에는 레이블이 둘 이상 있을 수 있습니다. 한 줄에 여러 레이블을 지정할 수 있습니다. Docker 1.10 이전에는 이렇게 하면 최종 이미지의 크기가 줄었지만 이제는 그렇지 않습니다. 그래도 다음 두 방법 가운데 하나로 하나의 지시어에 여러 레이블을 지정할 수 있습니다.

```dockerfile
LABEL multi.label1="value1" multi.label2="value2" other="value3"
```

```dockerfile
LABEL multi.label1="value1" \
      multi.label2="value2" \
      other="value3"
```

!!! note "Note"

    작은따옴표가 아니라 큰따옴표를 사용해야 합니다. 특히 문자열 보간을 사용할 때(예: `LABEL example="foo-$ENV_VAR"`) 작은따옴표는 변수의 값을 풀지 않고 문자열을 그대로 받아들입니다.

베이스 이미지(`FROM` 줄의 이미지)에 포함된 레이블은 이미지가 상속합니다. 레이블이 이미 있지만 값이 다르면 가장 최근에 적용된 값이 이전에 설정된 값을 재정의합니다.

다단계 빌드에서 중간 단계의 레이블은 최종 단계가 직접이든 간접이든 그 단계를 (`FROM`을 통해) 기반으로 할 때만 최종 이미지에 존재합니다. `COPY --from`이나 `RUN --mount=from=`으로만 참조하는 단계의 레이블은 출력 이미지에 포함되지 않습니다. 마지막 `FROM` 지시어에 지정한 베이스 이미지의 레이블은 항상 상속됩니다.

이미지의 레이블을 보려면 `docker image inspect` 명령을 사용합니다. `--format` 옵션을 사용하면 레이블만 표시할 수 있습니다.

```console
$ docker image inspect --format='{{json .Config.Labels}}' myimage
```

```json
{
  "com.example.vendor": "ACME Incorporated",
  "com.example.label-with-value": "foo",
  "version": "1.0",
  "description": "This text illustrates that label-values can span multiple lines.",
  "multi.label1": "value1",
  "multi.label2": "value2",
  "other": "value3"
}
```

### LABEL --unset

!!! note "Note"

    안정 버전 문법에서는 아직 사용할 수 없습니다. [`docker/dockerfile:1-labs`](#syntax) 버전을 사용하세요.

```dockerfile
LABEL --unset <key> [<key>...]
```

`--unset` 플래그는 베이스 이미지에서 상속된 레이블을 포함해 이미지에서 레이블을 제거합니다. 설정되지 않은 레이블을 제거해도 오류가 아닙니다.

```dockerfile
# syntax=docker/dockerfile:1-labs
FROM alpine
LABEL --unset org.opencontainers.image.description org.opencontainers.image.url
```

## MAINTAINER(사용 중단)

```dockerfile
MAINTAINER <name>
```

`MAINTAINER` 지시어는 생성된 이미지의 *Author* 필드를 설정합니다. `LABEL` 지시어는 이보다 훨씬 유연하므로 대신 사용해야 합니다. 필요한 메타데이터를 무엇이든 설정할 수 있고, `docker inspect` 등으로 쉽게 볼 수 있습니다. `MAINTAINER` 필드에 해당하는 레이블을 설정하려면 다음과 같이 할 수 있습니다.

```dockerfile
LABEL org.opencontainers.image.authors="SvenDowideit@home.org.au"
```

그러면 `docker inspect`에서 다른 레이블과 함께 볼 수 있습니다.

## EXPOSE

```dockerfile
EXPOSE <port> [<port>/<protocol>...]
```

`EXPOSE` 지시어는 컨테이너가 런타임에 지정된 네트워크 포트에서 수신 대기한다는 것을 Docker에 알립니다. 포트가 TCP에서 수신 대기하는지 UDP에서 수신 대기하는지 지정할 수 있으며, 프로토콜을 지정하지 않으면 기본값은 TCP입니다.

`EXPOSE` 지시어가 실제로 포트를 게시하는 것은 아닙니다. 어떤 포트를 게시할 의도인지에 대해 이미지를 빌드하는 사람과 컨테이너를 실행하는 사람 사이의 일종의 문서 역할을 합니다. 컨테이너를 실행할 때 포트를 게시하려면 `docker run`에 `-p` 플래그를 사용해 하나 이상의 포트를 게시하고 매핑하거나, `-P` 플래그를 사용해 노출된 모든 포트를 게시하고 높은 번호의 포트에 매핑합니다.

기본적으로 `EXPOSE`는 TCP를 가정합니다. UDP를 지정할 수도 있습니다.

```dockerfile
EXPOSE 80/udp
```

TCP와 UDP 둘 다에 노출하려면 두 줄을 포함합니다.

```dockerfile
EXPOSE 80/tcp
EXPOSE 80/udp
```

이 경우 `docker run`에 `-P`를 사용하면 포트가 TCP에 한 번, UDP에 한 번 노출됩니다. `-P`는 호스트에서 높은 번호의 임시 호스트 포트를 사용하므로 TCP와 UDP가 같은 포트를 사용하지 않는다는 점을 기억하세요.

`EXPOSE` 설정과 상관없이 런타임에 `-p` 플래그로 재정의할 수 있습니다. 예를 들면 다음과 같습니다.

```console
$ docker run -p 80:80/tcp -p 80:80/udp ...
```

호스트 시스템에서 포트 리디렉션을 설정하려면 [-P 플래그 사용하기](https://docs.docker.com/reference/cli/docker/container/run/#publish)를 참고하세요. `docker network` 명령은 특정 포트를 노출하거나 게시하지 않고도 컨테이너끼리 통신할 수 있는 네트워크를 만드는 기능을 지원합니다. 네트워크에 연결된 컨테이너는 어떤 포트로든 서로 통신할 수 있기 때문입니다. 자세한 정보는 [이 기능의 개요](../engine/network/index.md)를 참고하세요.

## ENV

```dockerfile
ENV <key>=<value> [<key>=<value>...]
```

`ENV` 지시어는 환경 변수 `<key>`를 값 `<value>`로 설정합니다. 이 값은 빌드 단계의 뒤따르는 모든 지시어의 환경에 존재하며, 많은 지시어에서 [인라인으로 치환](#environment-replacement)될 수도 있습니다. 값은 다른 환경 변수를 위해 해석되므로 이스케이프하지 않은 따옴표 문자는 제거됩니다. 명령줄 파싱과 마찬가지로 따옴표와 백슬래시를 사용해 값 안에 공백을 포함할 수 있습니다.

예를 들면 다음과 같습니다.

```dockerfile
ENV MY_NAME="John Doe"
ENV MY_DOG=Rex\ The\ Dog
ENV MY_CAT=fluffy
```

`ENV` 지시어에서는 한 번에 여러 `<key>=<value> ...` 변수를 설정할 수 있으며, 아래 예는 최종 이미지에서 같은 결과를 냅니다.

```dockerfile
ENV MY_NAME="John Doe" MY_DOG=Rex\ The\ Dog \
    MY_CAT=fluffy
```

`ENV`로 설정한 환경 변수는 결과 이미지로 컨테이너를 실행할 때도 유지됩니다. `docker inspect`로 값을 볼 수 있고 `docker run --env <key>=<value>`로 바꿀 수 있습니다.

단계는 상위 단계나 그 조상이 `ENV`로 설정한 모든 환경 변수를 상속합니다. 자세한 내용은 매뉴얼의 [다단계 빌드 절](../build/building/multi-stage.md)을 참고하세요.

환경 변수가 유지되면 예기치 않은 부작용이 생길 수 있습니다. 예를 들어 `ENV DEBIAN_FRONTEND=noninteractive`를 설정하면 `apt-get`의 동작이 바뀌어 이미지 사용자를 혼란스럽게 할 수 있습니다.

환경 변수가 최종 이미지가 아니라 빌드 중에만 필요하다면 대신 단일 명령에 대해 값을 설정하는 방법을 고려하세요.

```dockerfile
RUN DEBIAN_FRONTEND=noninteractive apt-get update && apt-get install -y ...
```

또는 최종 이미지에 남지 않는 [`ARG`](#arg)를 사용합니다.

```dockerfile
ARG DEBIAN_FRONTEND=noninteractive
RUN apt-get update && apt-get install -y ...
```

!!! note "Note"

    **대체 문법**

    `ENV` 지시어는 `=`를 생략한 대체 문법 `ENV <key> <value>`도 허용합니다. 예를 들면 다음과 같습니다.

    ```dockerfile
    ENV MY_VAR my-value
    ```

    이 문법으로는 하나의 `ENV` 지시어에서 여러 환경 변수를 설정할 수 없으며 혼란스러울 수 있습니다. 예를 들어 다음은 값이 `"TWO= THREE=world"`인 단일 환경 변수(`ONE`)를 설정합니다.

    ```dockerfile
    ENV ONE TWO= THREE=world
    ```

    대체 문법은 하위 호환성을 위해 지원되지만, 위에서 설명한 이유로 권장되지 않으며 이후 릴리스에서 제거될 수 있습니다.

### ENV --unset {#env---unset}

!!! note "Note"

    안정 버전 문법에서는 아직 사용할 수 없습니다. [`docker/dockerfile:1-labs`](#syntax) 버전을 사용하세요.

```dockerfile
ENV --unset <key> [<key>...]
```

`--unset` 플래그는 베이스 이미지에서 상속된 변수를 포함해 환경 변수를 제거합니다. 변수는 이미지 구성과 뒤따르는 빌드 단계의 환경에서 제거됩니다. 같은 이름의 빌드 인수도 제거됩니다. 이후 빌드 단계에서 빌드 인수를 사용하려면 [`ARG`](#arg)로 다시 선언하세요. 설정되지 않은 변수를 제거해도 오류가 아닙니다. 앞선 지시어가 설정한 값은 이미지 이력에 남습니다.

`PATH`가 제거되면 Linux의 `RUN` 지시어는 기본 `PATH`를 사용하며, 이 단계를 기반으로 하는 단계는 이미지 구성에 기본 `PATH`를 다시 추가합니다.

```dockerfile
# syntax=docker/dockerfile:1-labs
FROM busybox
ENV TEMP_TOKEN_PATH=/tmp/token
RUN ./setup.sh
ENV --unset TEMP_TOKEN_PATH
```

## ADD

ADD에는 두 가지 형식이 있습니다. 공백이 포함된 경로에는 후자의 형식이 필요합니다.

```dockerfile
ADD [OPTIONS] <src> ... <dest>
ADD [OPTIONS] ["<src>", ... "<dest>"]
```

사용할 수 있는 `[OPTIONS]`는 다음과 같습니다.

| 옵션                                  | 최소 Dockerfile 버전 |
| --------------------------------------- | -------------------------- |
| [`--keep-git-dir`](#add---keep-git-dir) | 1.1                        |
| [`--checksum`](#add---checksum)         | 1.6                        |
| [`--chmod`](#add---chmod)               | 1.2                        |
| [`--chown`](#add---chown)               |                            |
| [`--link`](#add---link)                 | 1.4                        |
| [`--unpack`](#add---unpack)             | 1.17                       |
| [`--exclude`](#add---exclude)           | 1.19                       |

`ADD` 지시어는 `<src>`에서 새 파일이나 디렉터리를 복사해 이미지 파일 시스템의 `<dest>` 경로에 추가합니다. 파일과 디렉터리는 빌드 컨텍스트, 원격 URL, Git 저장소에서 복사할 수 있습니다.

`ADD`와 `COPY` 지시어는 기능이 비슷하지만 목적이 조금 다릅니다. [`ADD`와 `COPY`의 차이](../build/building/best-practices.md#add-or-copy)에 대해 더 알아보세요.

### 소스

`ADD`에는 여러 소스 파일이나 디렉터리를 지정할 수 있습니다. 마지막 인수는 항상 대상이어야 합니다. 예를 들어 빌드 컨텍스트의 두 파일 `file1.txt`와 `file2.txt`를 빌드 컨테이너의 `/usr/src/things/`에 추가하려면 다음과 같이 합니다.

```dockerfile
ADD file1.txt file2.txt /usr/src/things/
```

직접 지정하든 와일드카드를 사용하든 여러 소스 파일을 지정하면 대상은 디렉터리여야 합니다(슬래시 `/`로 끝나야 합니다).

원격 위치의 파일을 추가하려면 URL이나 Git 저장소의 주소를 소스로 지정할 수 있습니다. 예를 들면 다음과 같습니다.

```dockerfile
ADD https://example.com/archive.zip /usr/src/things/
ADD git@github.com:user/repo.git /usr/src/things/
```

BuildKit은 `<src>`의 유형을 감지해 그에 맞게 처리합니다.

- `<src>`가 로컬 파일이나 디렉터리이면 디렉터리의 내용이 지정한 대상으로 복사됩니다. [빌드 컨텍스트의 파일 추가하기](#adding-files-from-the-build-context)를 참고하세요.
- `<src>`가 로컬 tar 아카이브이면 압축을 풀어 지정한 대상에 추출합니다. [로컬 tar 아카이브 추가하기](#adding-local-tar-archives)를 참고하세요.
- `<src>`가 URL이면 URL의 내용을 내려받아 지정한 대상에 둡니다. [URL의 파일 추가하기](#adding-files-from-a-url)를 참고하세요.
- `<src>`가 Git 저장소이면 저장소를 지정한 대상에 클론합니다. [Git 저장소의 파일 추가하기](#adding-files-from-a-git-repository)를 참고하세요.

#### 빌드 컨텍스트의 파일 추가하기

`http://`, `https://`, `git@` 프로토콜 접두사로 시작하지 않는 상대 경로나 로컬 경로는 모두 로컬 파일 경로로 간주됩니다. 로컬 파일 경로는 빌드 컨텍스트를 기준으로 합니다. 예를 들어 빌드 컨텍스트가 현재 디렉터리이면 `ADD file.txt /`는 `./file.txt` 파일을 빌드 컨테이너의 파일 시스템 루트에 추가합니다.

앞에 슬래시가 있거나 `ADD ../something /something`처럼 빌드 컨텍스트 밖으로 이동하는 소스 경로를 지정하면 상위 디렉터리 이동(`../`)이 자동으로 제거됩니다. 소스 경로 끝의 슬래시도 무시되므로 `ADD something/ /something`은 `ADD something /something`과 동등합니다.

소스가 디렉터리이면 파일 시스템 메타데이터를 포함해 디렉터리의 내용이 복사됩니다. 디렉터리 자체는 복사되지 않고 그 내용만 복사됩니다. 하위 디렉터리가 있으면 그것도 복사되어 대상에 있는 기존 디렉터리와 병합됩니다. 충돌은 파일 단위로, 추가되는 내용을 우선해 해결됩니다. 다만 디렉터리를 기존 파일 위에 복사하려고 하면 오류가 발생합니다.

소스가 파일이면 파일과 그 메타데이터가 대상으로 복사됩니다. 파일 권한은 보존됩니다. 소스가 파일이고 대상에 같은 이름의 디렉터리가 있으면 오류가 발생합니다.

표준 입력으로 Dockerfile을 빌드에 전달하면(`docker build - < Dockerfile`) 빌드 컨텍스트가 없습니다. 이 경우 `ADD` 지시어는 원격 파일을 복사하는 데만 사용할 수 있습니다. 표준 입력으로 tar 아카이브를 전달할 수도 있습니다(`docker build - < archive.tar`). 이때 아카이브 루트의 Dockerfile과 아카이브의 나머지 부분이 빌드의 컨텍스트로 사용됩니다.

##### 패턴 일치

로컬 파일의 경우 각 `<src>`에 와일드카드를 포함할 수 있으며, 일치 여부는 Go의 [filepath.Match](https://golang.org/pkg/path/filepath#Match) 규칙으로 판단합니다.

예를 들어 빌드 컨텍스트의 루트에서 `.png`로 끝나는 모든 파일과 디렉터리를 추가하려면 다음과 같이 합니다.

```dockerfile
ADD *.png /dest/
```

다음 예에서 `?`는 단일 문자 와일드카드로, 예를 들어 `index.js`와 `index.ts`에 일치합니다.

```dockerfile
ADD index.?s /dest/
```

특수 문자(`[`와 `]` 등)가 포함된 파일이나 디렉터리를 추가할 때는 일치 패턴으로 취급되지 않도록 Golang 규칙에 따라 해당 경로를 이스케이프해야 합니다. 예를 들어 `arr[0].txt`라는 파일을 추가하려면 다음을 사용합니다.

```dockerfile
ADD arr[[]0].txt /dest/
```

#### 로컬 tar 아카이브 추가하기

`ADD`의 소스로 로컬 tar 아카이브를 사용하고 아카이브가 인식되는 압축 형식(`gzip`, `bzip2`, `xz`, `zstd`, 또는 압축되지 않은 형식)이면, 아카이브의 압축을 풀어 지정한 대상에 추출합니다. 로컬 tar 아카이브는 기본적으로 추출됩니다. [`ADD --unpack` flag]를 참고하세요.

디렉터리가 추출될 때는 `tar -x`와 같은 방식으로 동작합니다. 결과는 다음의 합집합입니다.

1. 대상 경로에 이미 있던 것
2. 소스 트리의 내용. 충돌은 파일 단위로, 추가되는 내용을 우선해 해결됩니다.

!!! note "Note"

    파일이 인식되는 압축 형식인지는 파일의 이름이 아니라 오로지 내용만으로 식별합니다. 예를 들어 빈 파일의 이름이 우연히 `.tar.gz`로 끝나더라도 압축 파일로 인식되지 않으며, 압축 해제 오류 메시지도 생성되지 않고 파일이 그대로 대상에 복사됩니다.

#### URL의 파일 추가하기

소스가 원격 파일 URL인 경우 대상의 권한은 600이 됩니다. HTTP 응답에 `Last-Modified` 헤더가 있으면 그 헤더의 타임스탬프를 사용해 대상 파일의 `mtime`을 설정합니다. 하지만 `ADD` 중에 처리되는 다른 파일과 마찬가지로, `mtime`은 파일이 바뀌었는지와 캐시를 업데이트해야 하는지를 판단하는 데 포함되지 않습니다.

원격 파일이 tar 아카이브이면 기본적으로 추출되지 않습니다. 아카이브를 내려받아 추출하려면 [`ADD --unpack` flag]를 사용합니다.

대상이 슬래시로 끝나면 URL 경로에서 파일 이름을 유추합니다. 예를 들어 `ADD http://example.com/foobar /`는 `/foobar` 파일을 만듭니다. 적절한 파일 이름을 찾을 수 있도록 URL에는 의미 있는 경로가 있어야 합니다(`http://example.com`은 동작하지 않습니다).

대상이 슬래시로 끝나지 않으면 대상 경로가 URL에서 내려받은 파일의 이름이 됩니다. 예를 들어 `ADD http://example.com/foo /bar`는 `/bar` 파일을 만듭니다.

URL의 파일이 인증으로 보호되어 있다면 `ADD` 지시어가 인증을 지원하지 않으므로 `RUN wget`, `RUN curl`, 또는 컨테이너 안의 다른 도구를 사용해야 합니다.

##### 시크릿

`HTTP_AUTH_HEADER_<host>`와 `HTTP_AUTH_TOKEN_<host>` 시크릿을 사용해 원격 소스의 자격 증명을 설정할 수 있습니다. 자세한 내용은 [빌드 시크릿](../build/building/secrets.md#http-authentication-for-add)을 참고하세요.

#### Git 저장소의 파일 추가하기

Git 저장소를 `ADD`의 소스로 사용하려면 저장소의 HTTP 주소나 SSH 주소를 소스로 참조합니다. 저장소는 이미지의 지정한 대상에 클론됩니다.

```dockerfile
ADD https://github.com/user/repo.git /mydir/
```

URL 프래그먼트를 사용해 특정 브랜치, 태그, 커밋, 하위 디렉터리를 지정할 수 있습니다. 예를 들어 `buildkit` 저장소의 `v0.14.1` 태그에 있는 `docs` 디렉터리를 추가하려면 다음과 같이 합니다.

```dockerfile
ADD git@github.com:moby/buildkit.git#v0.14.1:docs /buildkit-docs
```

Git URL 프래그먼트에 대한 자세한 내용은 [URL 프래그먼트](../build/concepts/context.md#url-fragments)를 참고하세요.

Git 저장소에서 추가할 때 파일의 권한 비트는 644입니다. 저장소의 파일에 실행 비트가 설정되어 있으면 권한이 755로 설정됩니다. 디렉터리의 권한은 755로 설정됩니다.

Git 저장소를 소스로 사용할 때는 빌드 컨텍스트에서 저장소에 접근할 수 있어야 합니다. 공개든 비공개든 SSH로 저장소를 추가하려면 인증을 위해 SSH 키를 전달해야 합니다. 예를 들어 다음과 같은 Dockerfile이 있다고 합시다.

```dockerfile
# syntax=docker/dockerfile:1
FROM alpine
ADD git@git.example.com:foo/bar.git /bar
```

이 Dockerfile을 빌드하려면 `docker build`에 `--ssh` 플래그를 전달해 SSH 에이전트 소켓을 빌드에 마운트합니다. 예를 들면 다음과 같습니다.

```console
$ docker build --ssh default .
```

시크릿을 사용한 빌드에 대한 자세한 내용은 [빌드 시크릿](../build/building/secrets.md)을 참고하세요.

### 대상

대상 경로가 슬래시로 시작하면 절대 경로로 해석되며, 소스 파일은 현재 빌드 단계의 루트를 기준으로 지정한 대상에 복사됩니다.

```dockerfile
# create /abs/test.txt
ADD test.txt /abs/
```

끝의 슬래시는 의미가 있습니다. 예를 들어 `ADD test.txt /abs`는 `/abs`에 파일을 만들지만, `ADD test.txt /abs/`는 `/abs/test.txt`를 만듭니다.

대상 경로가 슬래시로 시작하지 않으면 빌드 컨테이너의 작업 디렉터리를 기준으로 해석됩니다.

```dockerfile
WORKDIR /usr/src/app
# create /usr/src/app/rel/test.txt
ADD test.txt rel/
```

대상이 없으면 경로에 없는 모든 디렉터리와 함께 만들어집니다.

소스가 파일이고 대상이 슬래시로 끝나지 않으면 소스 파일이 대상 경로에 파일로 기록됩니다.

### ADD --keep-git-dir {#add---keep-git-dir}

```dockerfile
ADD [--keep-git-dir=<boolean>] <src> ... <dir>
```

`<src>`가 원격 Git 저장소의 HTTP 주소나 SSH 주소이면 BuildKit은 기본적으로 `.git` 디렉터리를 제외한 Git 저장소의 내용을 이미지에 추가합니다.

`--keep-git-dir=true` 플래그를 사용하면 `.git` 디렉터리를 보존할 수 있습니다.

```dockerfile
# syntax=docker/dockerfile:1
FROM alpine
ADD --keep-git-dir=true https://github.com/moby/buildkit.git#v0.10.1 /buildkit
```

### ADD --checksum {#add---checksum}

```dockerfile
ADD [--checksum=<hash>] <src> ... <dir>
```

`--checksum` 플래그를 사용하면 원격 Git 자원이나 HTTP 자원의 체크섬을 확인할 수 있습니다.

- Git 소스의 경우 체크섬은 커밋 SHA입니다. 전체 커밋 SHA일 수도 있고 접두사(1자 이상)만 일치할 수도 있습니다.
- HTTP 소스의 경우 체크섬은 `sha256:<hash>` 형식의 SHA-256 콘텐츠 다이제스트입니다. 지원되는 해시 알고리즘은 SHA-256뿐입니다.

```dockerfile
ADD --checksum=be1f38e https://github.com/moby/buildkit.git#v0.26.2 /
ADD --checksum=sha256:24454f830cdb571e2c4ad15481119c43b3cafd48dd869a9b2945d1036d1dc68d https://mirrors.edge.kernel.org/pub/linux/kernel/Historic/linux-0.01.tar.gz /
```

### ADD --chmod {#add---chmod}

[`COPY --chmod`](#copy---chmod)를 참고하세요.

### ADD --chown {#add---chown}

[`COPY --chown`](#copy---chown)을 참고하세요.

### ADD --link {#add---link}

[`COPY --link`](#copy---link)를 참고하세요.

### ADD --unpack {#add---unpack}

```dockerfile
ADD [--unpack=<bool>] <src> ... <dir>
```

`--unpack` 플래그는 tar 아카이브(`gzip`, `bzip2`, `xz`, `zstd` 같은 압축 형식 포함)를 이미지에 추가할 때 자동으로 압축을 풀지 제어합니다. 로컬 tar 아카이브는 기본적으로 압축을 풀지만, 원격 tar 아카이브(`src`가 URL인 경우)는 압축을 풀지 않고 내려받습니다.

```dockerfile
# syntax=docker/dockerfile:1
FROM alpine
# Download and unpack archive.tar.gz into /download:
ADD --unpack=true https://example.com/archive.tar.gz /download
# Add local tar without unpacking:
ADD --unpack=false my-archive.tar.gz .
```

### ADD --exclude {#add---exclude}

[`COPY --exclude`](#copy---exclude)를 참고하세요.

## COPY

COPY에는 두 가지 형식이 있습니다. 공백이 포함된 경로에는 후자의 형식이 필요합니다.

```dockerfile
COPY [OPTIONS] <src> ... <dest>
COPY [OPTIONS] ["<src>", ... "<dest>"]
```

사용할 수 있는 `[OPTIONS]`는 다음과 같습니다.

| 옵션                             | 최소 Dockerfile 버전 |
| ---------------------------------- | -------------------------- |
| [`--from`](#copy---from)           |                            |
| [`--chmod`](#copy---chmod)         | 1.2                        |
| [`--chown`](#copy---chown)         |                            |
| [`--link`](#copy---link)           | 1.4                        |
| [`--parents`](#copy---parents)     | 1.20                       |
| [`--exclude`](#copy---exclude)     | 1.19                       |

`COPY` 지시어는 `<src>`에서 새 파일이나 디렉터리를 복사해 이미지 파일 시스템의 `<dest>` 경로에 추가합니다. 파일과 디렉터리는 빌드 컨텍스트, 빌드 단계, 이름 있는 컨텍스트, 이미지에서 복사할 수 있습니다.

`ADD`와 `COPY` 지시어는 기능이 비슷하지만 목적이 조금 다릅니다. [`ADD`와 `COPY`의 차이](../build/building/best-practices.md#add-or-copy)에 대해 더 알아보세요.

### 소스

`COPY`에는 여러 소스 파일이나 디렉터리를 지정할 수 있습니다. 마지막 인수는 항상 대상이어야 합니다. 예를 들어 빌드 컨텍스트의 두 파일 `file1.txt`와 `file2.txt`를 빌드 컨테이너의 `/usr/src/things/`로 복사하려면 다음과 같이 합니다.

```dockerfile
COPY file1.txt file2.txt /usr/src/things/
```

직접 지정하든 와일드카드를 사용하든 여러 소스 파일을 지정하면 대상은 디렉터리여야 합니다(슬래시 `/`로 끝나야 합니다).

`COPY`는 소스 위치를 빌드 단계, 컨텍스트, 이미지로 지정할 수 있는 `--from=<name>` 플래그를 받습니다. 다음 예는 `build`라는 단계의 파일을 복사합니다.

```dockerfile
FROM golang AS build
WORKDIR /app
RUN --mount=type=bind,target=. go build -o /myapp ./cmd

COPY --from=build /myapp /usr/bin/
```

이름 있는 소스에서 복사하는 방법에 대한 자세한 내용은 [`--from` 플래그](#copy---from)를 참고하세요.

#### 빌드 컨텍스트에서 복사하기

빌드 컨텍스트의 소스 파일을 복사할 때 경로는 컨텍스트의 루트를 기준으로 해석됩니다.

앞에 슬래시가 있거나 `COPY ../something /something`처럼 빌드 컨텍스트 밖으로 이동하는 소스 경로를 지정하면 상위 디렉터리 이동(`../`)이 자동으로 제거됩니다. 소스 경로 끝의 슬래시도 무시되므로 `COPY something/ /something`은 `COPY something /something`과 동등합니다.

소스가 디렉터리이면 파일 시스템 메타데이터를 포함해 디렉터리의 내용이 복사됩니다. 디렉터리 자체는 복사되지 않고 그 내용만 복사됩니다. 하위 디렉터리가 있으면 그것도 복사되어 대상에 있는 기존 디렉터리와 병합됩니다. 충돌은 파일 단위로, 추가되는 내용을 우선해 해결됩니다. 다만 디렉터리를 기존 파일 위에 복사하려고 하면 오류가 발생합니다.

소스가 파일이면 파일과 그 메타데이터가 대상으로 복사됩니다. 파일 권한은 보존됩니다. 소스가 파일이고 대상에 같은 이름의 디렉터리가 있으면 오류가 발생합니다.

표준 입력으로 Dockerfile을 빌드에 전달하면(`docker build - < Dockerfile`) 빌드 컨텍스트가 없습니다. 이 경우 `COPY` 지시어는 [`--from` 플래그](#copy---from)를 사용해 다른 단계, 이름 있는 컨텍스트, 이미지의 파일을 복사하는 데만 사용할 수 있습니다. 표준 입력으로 tar 아카이브를 전달할 수도 있습니다(`docker build - < archive.tar`). 이때 아카이브 루트의 Dockerfile과 아카이브의 나머지 부분이 빌드의 컨텍스트로 사용됩니다.

Git 저장소를 빌드 컨텍스트로 사용할 때 복사된 파일의 권한 비트는 644입니다. 저장소의 파일에 실행 비트가 설정되어 있으면 권한이 755로 설정됩니다. 디렉터리의 권한은 755로 설정됩니다.

##### 패턴 일치

로컬 파일의 경우 각 `<src>`에 와일드카드를 포함할 수 있으며, 일치 여부는 Go의 [filepath.Match](https://golang.org/pkg/path/filepath#Match) 규칙으로 판단합니다.

예를 들어 빌드 컨텍스트의 루트에서 `.png`로 끝나는 모든 파일과 디렉터리를 추가하려면 다음과 같이 합니다.

```dockerfile
COPY *.png /dest/
```

다음 예에서 `?`는 단일 문자 와일드카드로, 예를 들어 `index.js`와 `index.ts`에 일치합니다.

```dockerfile
COPY index.?s /dest/
```

특수 문자(`[`와 `]` 등)가 포함된 파일이나 디렉터리를 추가할 때는 일치 패턴으로 취급되지 않도록 Golang 규칙에 따라 해당 경로를 이스케이프해야 합니다. 예를 들어 `arr[0].txt`라는 파일을 추가하려면 다음을 사용합니다.

```dockerfile
COPY arr[[]0].txt /dest/
```

### 대상

대상 경로가 슬래시로 시작하면 절대 경로로 해석되며, 소스 파일은 현재 빌드 단계의 루트를 기준으로 지정한 대상에 복사됩니다.

```dockerfile
# create /abs/test.txt
COPY test.txt /abs/
```

끝의 슬래시는 의미가 있습니다. 예를 들어 `COPY test.txt /abs`는 `/abs`에 파일을 만들지만, `COPY test.txt /abs/`는 `/abs/test.txt`를 만듭니다.

대상 경로가 슬래시로 시작하지 않으면 빌드 컨테이너의 작업 디렉터리를 기준으로 해석됩니다.

```dockerfile
WORKDIR /usr/src/app
# create /usr/src/app/rel/test.txt
COPY test.txt rel/
```

대상이 없으면 경로에 없는 모든 디렉터리와 함께 만들어집니다.

소스가 파일이고 대상이 슬래시로 끝나지 않으면 소스 파일이 대상 경로에 파일로 기록됩니다.

### COPY --from {#copy---from}

기본적으로 `COPY` 지시어는 빌드 컨텍스트의 파일을 복사합니다. `COPY --from` 플래그를 사용하면 대신 이미지, 빌드 단계, 이름 있는 컨텍스트의 파일을 복사할 수 있습니다.

```dockerfile
COPY [--from=<image|stage|context>] <src> ... <dest>
```

[다단계 빌드](../build/building/multi-stage.md)의 빌드 단계에서 복사하려면 복사할 단계의 이름을 지정합니다. 단계 이름은 `FROM` 지시어에 `AS` 키워드를 사용해 지정합니다.

```dockerfile
# syntax=docker/dockerfile:1
FROM alpine AS build
COPY . .
RUN apk add clang
RUN clang -o /hello hello.c

FROM scratch
COPY --from=build /hello /
```

이름 있는 컨텍스트(`--build-context <name>=<source>`로 지정)나 이미지에서 직접 파일을 복사할 수도 있습니다. 다음 예는 공식 Nginx 이미지의 `nginx.conf` 파일을 복사합니다.

```dockerfile
COPY --from=nginx:latest /etc/nginx/nginx.conf /nginx.conf
```

`COPY --from`의 소스 경로는 항상 지정한 이미지나 단계의 파일 시스템 루트를 기준으로 해석됩니다.

### COPY --chmod {#copy---chmod}

```dockerfile
COPY [--chmod=<perms>] <src> ... <dest>
```

`--chmod` 플래그는 8진수 표기법(예: `755`, `644`)과 기호 표기법(예: `+x`, `g=u`)을 지원합니다. 기호 표기법(Dockerfile 버전 1.14에서 추가)은 8진수로 충분히 유연하지 않을 때 유용합니다. 예를 들어 `u=rwX,go=rX`는 디렉터리를 755로, 파일을 644로 설정하면서 이미 실행 비트가 있는 파일의 실행 비트를 보존합니다. (대문자 `X`는 "디렉터리이거나 이미 실행 가능한 경우에만 실행 가능"을 뜻합니다.)

기호 표기법 문법에 대한 자세한 내용은 [chmod(1) 매뉴얼](https://man.freebsd.org/cgi/man.cgi?chmod)을 참고하세요.

8진수 표기법을 사용하는 예는 다음과 같습니다.

```dockerfile
COPY --chmod=755 app.sh /app/
COPY --chmod=644 file.txt /data/
ARG MODE=440
COPY --chmod=$MODE . .
```

기호 표기법을 사용하는 예는 다음과 같습니다.

```dockerfile
COPY --chmod=+x script.sh /app/
COPY --chmod=u=rwX,go=rX . /app/
COPY --chmod=g=u config/ /config/
```

`--chmod` 플래그는 Windows 컨테이너를 빌드할 때 지원되지 않습니다.

### COPY --chown {#copy---chown}

```dockerfile
COPY [--chown=<user>:<group>] <src> ... <dest>
```

복사된 파일의 소유권을 설정합니다. 이 플래그가 없으면 파일은 UID 0과 GID 0으로 만들어집니다.

이 플래그는 사용자 이름, 그룹 이름, UID, GID를 어떤 조합으로든 받습니다. `--chown=<user>`나 `--chown=<user>:`로 그룹을 생략하면, 사용자 이름은 `/etc/passwd` 항목의 기본 GID를 사용합니다. 숫자 UID는 `/etc/passwd`를 조회하지 않고 GID에 같은 숫자 값을 사용합니다. 예를 들어 `--chown=1000:`은 `/etc/passwd`에 있는 그 사용자의 기본 GID가 다르더라도 UID와 GID를 모두 1000으로 설정합니다.

```dockerfile
COPY --chown=55:mygroup files* /somedir/
COPY --chown=bin files* /somedir/
COPY --chown=bin: files* /somedir/
COPY --chown=1 files* /somedir/
COPY --chown=10:11 files* /somedir/
COPY --chown=myuser:mygroup --chmod=644 files* /somedir/
```

숫자 ID 대신 이름을 사용하면 BuildKit은 컨테이너의 루트 파일 시스템에 있는 `/etc/passwd`와 `/etc/group`으로 이름을 해석합니다. 이 파일이 없거나 지정한 이름이 들어 있지 않으면 빌드가 실패합니다. 숫자 ID에는 이 조회가 필요 없습니다. [`--link`](#copy---link)와 함께 사용하면 파일이 빈 파일 시스템으로 복사되므로 이름을 해석할 수 없으며, `--chown`에 숫자 ID를 사용해야 합니다.

`--chown` 플래그는 Windows 컨테이너를 빌드할 때 지원되지 않습니다.

### COPY --link {#copy---link}

```dockerfile
COPY [--link[=<boolean>]] <src> ... <dest>
```

`COPY`나 `ADD` 명령에서 이 플래그를 활성화하면 향상된 의미 체계로 파일을 복사할 수 있습니다. 파일이 독립적인 자체 레이어에 남으며, 이전 레이어의 명령이 바뀌어도 무효화되지 않습니다.

`--link`를 사용하면 소스 파일이 빈 대상 디렉터리로 복사됩니다. 이 디렉터리는 이전 상태 위에 연결되는 레이어가 됩니다.

```dockerfile
# syntax=docker/dockerfile:1
FROM alpine
COPY --link /foo /bar
```

이는 다음 두 빌드를 수행하는 것과 동등합니다.

```dockerfile
FROM alpine
```

그리고

```dockerfile
FROM scratch
COPY /foo /bar
```

두 이미지의 모든 레이어를 하나로 병합합니다.

#### `--link` 사용의 이점

`--link`를 사용하면 이전 레이어가 바뀌었더라도 뒤따르는 빌드에서 `--cache-from`으로 이미 빌드된 레이어를 재사용할 수 있습니다. 이는 다단계 빌드에서 특히 중요합니다. 예전에는 같은 단계의 앞선 명령이 바뀌면 `COPY --from` 문이 무효화되어 중간 단계를 다시 빌드해야 했기 때문입니다. `--link`를 사용하면 이전 빌드가 생성한 레이어를 재사용해 새 레이어 위에 병합합니다. 베이스 이미지가 업데이트될 때 전체 빌드를 다시 실행하지 않고도 이미지를 쉽게 리베이스할 수 있다는 뜻이기도 합니다. 이를 지원하는 백엔드에서 BuildKit은 클라이언트와 레지스트리 사이에서 레이어를 푸시하거나 풀할 필요 없이 이 리베이스 작업을 할 수 있습니다. BuildKit은 이런 경우를 감지해 새 레이어와 기존 레이어를 올바른 순서로 담은 새 이미지 매니페스트만 만듭니다.

`--link`를 사용하고 베이스 이미지의 파일에 접근해야 하는 다른 명령이 없을 때도 BuildKit이 베이스 이미지를 가져오지 않는 같은 동작이 일어날 수 있습니다. 이 경우 BuildKit은 `COPY` 명령의 레이어만 빌드해 레지스트리에서 베이스 이미지의 레이어 바로 위에 직접 푸시합니다.

#### `--link=false`와의 비호환성

`--link`를 사용하면 `COPY/ADD` 명령은 이전 상태의 어떤 파일도 읽을 수 없습니다. 즉 이전 상태에서 대상 디렉터리가 심볼릭 링크를 포함하는 경로였다면 `COPY/ADD`가 그것을 따라갈 수 없습니다. 최종 이미지에서 `--link`로 만든 대상 경로는 항상 디렉터리만 포함하는 경로입니다.

대상 경로에서 심볼릭 링크를 따라가는 동작에 의존하지 않는다면 항상 `--link`를 사용하는 것이 권장됩니다. `--link`의 성능은 기본 동작과 같거나 더 좋으며, 캐시를 재사용하기에 훨씬 좋은 조건을 만듭니다.

경로를 하위 디렉터리로 복사할 때 `--link`는 항상 파일 시스템의 루트부터 복사합니다. 디렉터리를 복사할 때 기존 모드는 복사된 경로의 새 모드로 재정의됩니다. 더 느슨한 권한을 가진 `/tmp` 디렉터리처럼 디렉터리에 특정 모드가 필요하다면, `--link`를 사용하지 않거나, 복사를 기본 구성 요소로 풀어 쓰거나, `--chmod`를 사용해 덮어쓰는 디렉터리의 권한이 같게 해야 할 수 있습니다.

### COPY --parents {#copy---parents}

```dockerfile
COPY [--parents[=<boolean>]] <src> ... <dest>
```

`--parents` 플래그는 `src` 항목의 상위 디렉터리를 보존합니다. 이 플래그의 기본값은 `false`입니다.

```dockerfile
# syntax=docker/dockerfile:1
FROM scratch

COPY ./x/a.txt ./y/a.txt /no_parents/
COPY --parents ./x/a.txt ./y/a.txt /parents/

# /no_parents/a.txt
# /parents/x/a.txt
# /parents/y/a.txt
```

이 동작은 [Linux `cp` 유틸리티](https://www.man7.org/linux/man-pages/man1/cp.1.html)의 `--parents` 플래그나 [`rsync`](https://man7.org/linux/man-pages/man1/rsync.1.html)의 `--relative` 플래그와 비슷합니다.

Rsync와 마찬가지로 소스 경로에 점과 슬래시(`./`)를 넣어 보존할 상위 디렉터리를 제한할 수 있습니다. 이런 지점이 있으면 그 뒤의 상위 디렉터리만 보존됩니다. 소스 경로가 절대 경로여야 하는, `--from`을 사용한 단계 간 복사에서 특히 유용할 수 있습니다.

```dockerfile
# syntax=docker/dockerfile:1
FROM scratch

COPY --parents ./x/./y/*.txt /parents/

# Build context:
# ./x/y/a.txt
# ./x/y/b.txt
#
# Output:
# /parents/y/a.txt
# /parents/y/b.txt
```

`**` 와일드카드는 0개를 포함해 임의 개수의 경로 구성 요소와 일치하며, 여러 디렉터리 수준에 걸쳐 재귀적으로 파일을 일치시키는 데 사용할 수 있습니다.

```dockerfile
# syntax=docker/dockerfile:1
FROM scratch

COPY --parents ./src/**/*.txt /parents/

# Build context:
# ./src/a.txt
# ./src/x/b.txt
# ./src/x/y/c.txt
#
# Output:
# /parents/src/a.txt
# /parents/src/x/b.txt
# /parents/src/x/y/c.txt
```

`--parents` 플래그를 지정하지 않은 상태에서 파일 이름이 충돌하면 Linux `cp` 작업은 명시적인 오류 메시지(`cp: will not overwrite just-created './x/a.txt' with './y/a.txt'`)와 함께 실패하지만, Buildkit은 대상에 있는 타깃 파일을 조용히 덮어쓴다는 점에 유의하세요.

`src` 항목이 하나뿐인 `COPY` 지시어로도 디렉터리 구조를 보존할 수 있지만, 보통은 결과 이미지의 레이어 수를 가능한 한 적게 유지하는 편이 더 유리합니다. 따라서 `--parents` 플래그를 사용하면 Buildkit은 디렉터리 구조를 그대로 유지하면서 여러 `COPY` 지시어를 하나로 묶을 수 있습니다.

### COPY --exclude {#copy---exclude}

```dockerfile
COPY [--exclude=<path> ...] <src> ... <dest>
```

`--exclude` 플래그를 사용하면 제외할 파일의 경로 표현식을 지정할 수 있습니다.

경로 표현식은 `<src>`와 같은 형식을 따르며, 와일드카드를 지원하고 Go의 [filepath.Match](https://golang.org/pkg/path/filepath#Match) 규칙으로 일치시킵니다. 예를 들어 확장자가 `.txt`인 파일을 제외하고 "hom"으로 시작하는 모든 파일을 추가하려면 다음과 같이 합니다.

```dockerfile
# syntax=docker/dockerfile:1
FROM scratch

COPY --exclude=*.txt hom* /mydir/
```

`COPY` 지시어에 `--exclude` 옵션을 여러 번 지정할 수 있습니다. 지정한 `--exclude` 패턴 가운데 하나라도 일치하는 파일은 경로가 `<src>`에 지정한 패턴과 일치하더라도 복사되지 않습니다. 확장자가 `.txt`이거나 `.md`인 파일을 제외하고 "hom"으로 시작하는 모든 파일을 추가하려면 다음과 같이 합니다.

```dockerfile
# syntax=docker/dockerfile:1
FROM scratch

COPY --exclude=*.txt --exclude=*.md hom* /mydir/
```

## ENTRYPOINT

`ENTRYPOINT`를 사용하면 실행 파일처럼 실행되는 컨테이너를 구성할 수 있습니다.

`ENTRYPOINT`에는 두 가지 형식이 있습니다.

- 선호되는 형식인 exec 형식:

    ```dockerfile
    ENTRYPOINT ["executable", "param1", "param2"]
    ```

- 셸 형식:

    ```dockerfile
    ENTRYPOINT command param1 param2
    ```

여러 형식에 대한 자세한 내용은 [셸 형식과 exec 형식](#shell-and-exec-form)을 참고하세요.

다음 명령은 기본 콘텐츠로 `nginx`의 컨테이너를 시작해 80 포트에서 수신 대기합니다.

```console
$ docker run -i -t --rm -p 80:80 nginx
```

`docker run <image>`의 명령줄 인수는 exec 형식 `ENTRYPOINT`의 모든 요소 뒤에 덧붙으며, `CMD`로 지정한 모든 요소를 재정의합니다.

이렇게 하면 진입점에 인수를 전달할 수 있습니다. 즉 `docker run <image> -d`는 진입점에 `-d` 인수를 전달합니다. `docker run --entrypoint` 플래그를 사용해 `ENTRYPOINT` 지시어를 재정의할 수 있습니다.

셸 형식의 `ENTRYPOINT`는 `CMD`나 `docker run` 명령줄 인수를 무시합니다. 또한 `ENTRYPOINT`를 시그널을 전달하지 않는 `/bin/sh -c`의 하위 명령으로 시작합니다. 즉 실행 파일이 컨테이너의 `PID 1`이 되지 않으며 Unix 시그널을 받지 못합니다. 이 경우 실행 파일은 `docker stop <container>`가 보내는 `SIGTERM`을 받지 못합니다.

Dockerfile의 마지막 `ENTRYPOINT` 지시어만 효과가 있습니다.

### exec 형식 ENTRYPOINT 예

`ENTRYPOINT`의 exec 형식으로 비교적 바뀌지 않는 기본 명령과 인수를 설정하고, `CMD`로 바뀔 가능성이 더 큰 추가 기본값을 설정할 수 있습니다.

exec 형식 `ENTRYPOINT`를 `CMD`와 결합할 때는 `CMD`도 exec 형식을 사용하세요. `CMD`의 셸 형식을 사용하면 `/bin/sh -c`로 감싸지므로, `ENTRYPOINT`가 명령과 매개변수 자체가 아니라 셸 호출을 인수로 받게 됩니다. [CMD와 ENTRYPOINT의 상호 작용 이해하기](#understand-how-cmd-and-entrypoint-interact)를 참고하세요.

```dockerfile
FROM ubuntu
ENTRYPOINT ["top", "-b"]
CMD ["-c"]
```

컨테이너를 실행하면 `top`이 유일한 프로세스임을 볼 수 있습니다.

```console
$ docker run -it --rm --name test  top -H

top - 08:25:00 up  7:27,  0 users,  load average: 0.00, 0.01, 0.05
Threads:   1 total,   1 running,   0 sleeping,   0 stopped,   0 zombie
%Cpu(s):  0.1 us,  0.1 sy,  0.0 ni, 99.7 id,  0.0 wa,  0.0 hi,  0.0 si,  0.0 st
KiB Mem:   2056668 total,  1616832 used,   439836 free,    99352 buffers
KiB Swap:  1441840 total,        0 used,  1441840 free.  1324440 cached Mem

  PID USER      PR  NI    VIRT    RES    SHR S %CPU %MEM     TIME+ COMMAND
    1 root      20   0   19744   2336   2080 R  0.0  0.1   0:00.04 top
```

결과를 더 자세히 살펴보려면 `docker exec`를 사용합니다.

```console
$ docker exec -it test ps aux

USER       PID %CPU %MEM    VSZ   RSS TTY      STAT START   TIME COMMAND
root         1  2.6  0.1  19752  2352 ?        Ss+  08:24   0:00 top -b -H
root         7  0.0  0.1  15572  2164 ?        R+   08:25   0:00 ps aux
```

`docker stop test`를 사용하면 `top`에 정상적으로 종료하도록 요청할 수 있습니다.

다음 Dockerfile은 `ENTRYPOINT`를 사용해 Apache를 포그라운드에서(즉 `PID 1`로) 실행하는 방법을 보여 줍니다.

```dockerfile
FROM debian:stable
RUN apt-get update && apt-get install -y --force-yes apache2
EXPOSE 80 443
VOLUME ["/var/www", "/var/log/apache2", "/etc/apache2"]
ENTRYPOINT ["/usr/sbin/apache2ctl", "-D", "FOREGROUND"]
```

단일 실행 파일을 위한 시작 스크립트를 작성해야 한다면 `exec`와 `gosu` 명령을 사용해 최종 실행 파일이 Unix 시그널을 받게 할 수 있습니다.

```bash
#!/usr/bin/env bash
set -e

if [ "$1" = 'postgres' ]; then
    chown -R postgres "$PGDATA"

    if [ -z "$(ls -A "$PGDATA")" ]; then
        gosu postgres initdb
    fi

    exec gosu postgres "$@"
fi

exec "$@"
```

마지막으로, 종료할 때 추가 정리 작업을 하거나 다른 컨테이너와 통신해야 하는 경우, 또는 둘 이상의 실행 파일을 조율하는 경우에는 `ENTRYPOINT` 스크립트가 Unix 시그널을 받아 전달한 다음 추가 작업을 하게 해야 할 수 있습니다.

```bash
#!/bin/sh
# Note: I've written this using sh so it works in the busybox container too

# USE the trap if you need to also do manual cleanup after the service is stopped,
#     or need to start multiple services in the one container
trap "echo TRAPed signal" HUP INT QUIT TERM

# start service in background here
/usr/sbin/apachectl start

echo "[hit enter key to exit] or run 'docker stop <container>'"
read

# stop service and clean up here
echo "stopping apache"
/usr/sbin/apachectl stop

echo "exited $0"
```

이 이미지를 `docker run -it --rm -p 80:80 --name test apache`로 실행하면 `docker exec`나 `docker top`으로 컨테이너의 프로세스를 살펴본 다음 스크립트에 Apache를 중지하도록 요청할 수 있습니다.

```console
$ docker exec -it test ps aux

USER       PID %CPU %MEM    VSZ   RSS TTY      STAT START   TIME COMMAND
root         1  0.1  0.0   4448   692 ?        Ss+  00:42   0:00 /bin/sh /run.sh 123 cmd cmd2
root        19  0.0  0.2  71304  4440 ?        Ss   00:42   0:00 /usr/sbin/apache2 -k start
www-data    20  0.2  0.2 360468  6004 ?        Sl   00:42   0:00 /usr/sbin/apache2 -k start
www-data    21  0.2  0.2 360468  6000 ?        Sl   00:42   0:00 /usr/sbin/apache2 -k start
root        81  0.0  0.1  15572  2140 ?        R+   00:44   0:00 ps aux

$ docker top test

PID                 USER                COMMAND
10035               root                {run.sh} /bin/sh /run.sh 123 cmd cmd2
10054               root                /usr/sbin/apache2 -k start
10055               33                  /usr/sbin/apache2 -k start
10056               33                  /usr/sbin/apache2 -k start

$ /usr/bin/time docker stop test

test
real	0m 0.27s
user	0m 0.03s
sys	0m 0.03s
```

!!! note "Note"

    `--entrypoint`를 사용해 `ENTRYPOINT` 설정을 재정의할 수 있지만, 실행할 바이너리만 설정할 수 있습니다(`sh -c`는 사용되지 않습니다).

### 셸 형식 ENTRYPOINT 예

`ENTRYPOINT`에 일반 문자열을 지정하면 `/bin/sh -c`에서 실행됩니다. 이 형식은 셸 처리로 셸 환경 변수를 치환하며, `CMD`나 `docker run` 명령줄 인수를 무시합니다. `docker stop`이 오래 실행되는 `ENTRYPOINT` 실행 파일에 올바르게 시그널을 보내게 하려면 `exec`로 시작해야 한다는 점을 기억하세요.

```dockerfile
FROM ubuntu
ENTRYPOINT exec top -b
```

이 이미지를 실행하면 단일 `PID 1` 프로세스가 표시됩니다.

```console
$ docker run -it --rm --name test top

Mem: 1704520K used, 352148K free, 0K shrd, 0K buff, 140368121167873K cached
CPU:   5% usr   0% sys   0% nic  94% idle   0% io   0% irq   0% sirq
Load average: 0.08 0.03 0.05 2/98 6
  PID  PPID USER     STAT   VSZ %VSZ %CPU COMMAND
    1     0 root     R     3164   0%   0% top -b
```

`docker stop`을 실행하면 깔끔하게 종료됩니다.

```console
$ /usr/bin/time docker stop test

test
real	0m 0.20s
user	0m 0.02s
sys	0m 0.04s
```

`ENTRYPOINT`의 시작 부분에 `exec`를 추가하는 것을 잊었다면 다음과 같습니다.

```dockerfile
FROM ubuntu
ENTRYPOINT top -b
CMD -- --ignored-param1
```

그러면 다음과 같이 실행할 수 있습니다(다음 단계를 위해 이름을 지정합니다).

```console
$ docker run -it --name test top --ignored-param2

top - 13:58:24 up 17 min,  0 users,  load average: 0.00, 0.00, 0.00
Tasks:   2 total,   1 running,   1 sleeping,   0 stopped,   0 zombie
%Cpu(s): 16.7 us, 33.3 sy,  0.0 ni, 50.0 id,  0.0 wa,  0.0 hi,  0.0 si,  0.0 st
MiB Mem :   1990.8 total,   1354.6 free,    231.4 used,    404.7 buff/cache
MiB Swap:   1024.0 total,   1024.0 free,      0.0 used.   1639.8 avail Mem

  PID USER      PR  NI    VIRT    RES    SHR S  %CPU  %MEM     TIME+ COMMAND
    1 root      20   0    2612    604    536 S   0.0   0.0   0:00.02 sh
    6 root      20   0    5956   3188   2768 R   0.0   0.2   0:00.00 top
```

`top`의 출력에서 지정한 `ENTRYPOINT`가 `PID 1`이 아님을 볼 수 있습니다.

이때 `docker stop test`를 실행하면 컨테이너가 깔끔하게 종료되지 않습니다. `stop` 명령은 타임아웃 뒤에 강제로 `SIGKILL`을 보내게 됩니다.

```console
$ docker exec -it test ps waux

USER       PID %CPU %MEM    VSZ   RSS TTY      STAT START   TIME COMMAND
root         1  0.4  0.0   2612   604 pts/0    Ss+  13:58   0:00 /bin/sh -c top -b --ignored-param2
root         6  0.0  0.1   5956  3188 pts/0    S+   13:58   0:00 top -b
root         7  0.0  0.1   5884  2816 pts/1    Rs+  13:58   0:00 ps waux

$ /usr/bin/time docker stop test

test
real	0m 10.19s
user	0m 0.04s
sys	0m 0.03s
```

### CMD와 ENTRYPOINT의 상호 작용 이해하기

`CMD`와 `ENTRYPOINT` 지시어는 모두 컨테이너를 실행할 때 어떤 명령이 실행될지 정의합니다. 둘의 협력을 설명하는 몇 가지 규칙이 있습니다.

1. Dockerfile은 `CMD`나 `ENTRYPOINT` 명령을 하나 이상 지정해야 합니다.

2. 컨테이너를 실행 파일로 사용할 때는 `ENTRYPOINT`를 정의해야 합니다.

3. `CMD`는 `ENTRYPOINT` 명령의 기본 인수를 정의하거나 컨테이너에서 임시 명령을 실행하는 방법으로 사용해야 합니다.

4. 다른 인수로 컨테이너를 실행하면 `CMD`는 재정의됩니다.

아래 표는 여러 `ENTRYPOINT` / `CMD` 조합에서 어떤 명령이 실행되는지 보여 줍니다.

|                                | ENTRYPOINT 없음              | ENTRYPOINT exec_entry p1_entry | ENTRYPOINT ["exec_entry", "p1_entry"]          |
| :----------------------------- | :------------------------- | :----------------------------- | :--------------------------------------------- |
| **CMD 없음**                     | 오류, 허용되지 않음         | /bin/sh -c exec_entry p1_entry | exec_entry p1_entry                            |
| **CMD ["exec_cmd", "p1_cmd"]** | exec_cmd p1_cmd            | /bin/sh -c exec_entry p1_entry | exec_entry p1_entry exec_cmd p1_cmd            |
| **CMD exec_cmd p1_cmd**        | /bin/sh -c exec_cmd p1_cmd | /bin/sh -c exec_entry p1_entry | exec_entry p1_entry /bin/sh -c exec_cmd p1_cmd |

!!! note "Note"

    베이스 이미지에 `CMD`가 정의되어 있으면 `ENTRYPOINT`를 설정할 때 `CMD`가 빈 값으로 재설정됩니다. 이 경우 값을 가지려면 현재 이미지에서 `CMD`를 정의해야 합니다.

## VOLUME

```dockerfile
VOLUME ["/data"]
```

`VOLUME` 지시어는 지정한 이름의 마운트 지점을 만들고, 네이티브 호스트나 다른 컨테이너에서 외부로 마운트된 볼륨을 담는 것으로 표시합니다. 값은 JSON 배열 `VOLUME ["/var/log/"]`일 수도 있고, `VOLUME /var/log`나 `VOLUME /var/log /var/db`처럼 여러 인수가 있는 일반 문자열일 수도 있습니다. 자세한 정보와 예, Docker 클라이언트를 통한 마운트 방법은 [*볼륨으로 디렉터리 공유하기*](../engine/storage/volumes.md) 문서를 참고하세요.

`docker run` 명령은 베이스 이미지 안의 지정한 위치에 있는 데이터로 새로 만든 볼륨을 초기화합니다. 예를 들어 다음 Dockerfile 조각을 살펴보세요.

```dockerfile
FROM ubuntu
RUN mkdir /myvol
RUN echo "hello world" > /myvol/greeting
VOLUME /myvol
```

이 Dockerfile로 만든 이미지에서 `docker run`을 실행하면 `/myvol`에 새 마운트 지점을 만들고 `greeting` 파일을 새로 만든 볼륨으로 복사합니다.

### 볼륨 지정에 대한 참고 사항

Dockerfile의 볼륨에 대해서는 다음 사항을 기억하세요.

- **Windows 기반 컨테이너의 볼륨**: Windows 기반 컨테이너를 사용할 때 컨테이너 안에 있는 볼륨의 대상은 다음 가운데 하나여야 합니다.

    - 존재하지 않거나 비어 있는 디렉터리
    - `C:`가 아닌 드라이브

- **Dockerfile 안에서 볼륨 변경하기**: 볼륨을 선언한 뒤 빌드 단계에서 볼륨 안의 데이터를 변경하면, 레거시 빌더를 사용할 때는 그 변경이 버려집니다. Buildkit을 사용할 때는 변경이 유지됩니다.

- **JSON 형식**: 목록은 JSON 배열로 파싱됩니다. 단어를 작은따옴표(`'`)가 아니라 큰따옴표(`"`)로 묶어야 합니다.

- **호스트 디렉터리는 컨테이너 런타임에 선언됨**: 호스트 디렉터리(마운트 지점)는 본질적으로 호스트에 종속됩니다. 이는 이미지의 이식성을 보존하기 위한 것으로, 특정 호스트 디렉터리를 모든 호스트에서 사용할 수 있다고 보장할 수 없기 때문입니다. 이런 이유로 Dockerfile 안에서는 호스트 디렉터리를 마운트할 수 없습니다. `VOLUME` 지시어는 `host-dir` 매개변수 지정을 지원하지 않습니다. 컨테이너를 만들거나 실행할 때 마운트 지점을 지정해야 합니다.

### VOLUME --unset

!!! note "Note"

    안정 버전 문법에서는 아직 사용할 수 없습니다. [`docker/dockerfile:1-labs`](#syntax) 버전을 사용하세요.

```dockerfile
VOLUME --unset ["/data"]
VOLUME --unset /var/log /var/db
```

`--unset` 플래그는 베이스 이미지에서 상속된 볼륨을 포함해 이미지 구성에서 볼륨을 제거합니다. 경로를 비교할 때 끝의 슬래시와 중복된 슬래시는 무시되므로 `/data/`는 `/data`로 정의된 볼륨과 일치합니다. 정의되지 않은 볼륨을 제거해도 오류가 아닙니다.

```dockerfile
# syntax=docker/dockerfile:1-labs
FROM postgres
VOLUME --unset /var/lib/postgresql/data
```

## USER

```dockerfile
USER <user>[:<group>]
```

또는

```dockerfile
USER <UID>[:<GID>]
```

`USER` 지시어는 현재 단계의 나머지 부분에서 기본 사용자와 그룹으로 사용할 사용자 이름(또는 UID)과 선택적으로 사용자 그룹(또는 GID)을 설정합니다. 지정한 사용자는 `RUN` 지시어에 사용되며, 런타임에는 해당 `ENTRYPOINT`와 `CMD` 명령을 실행합니다.

> 사용자의 그룹을 지정하면 사용자는 지정한 그룹에*만* 속하게 된다는 점에 유의하세요. 구성된 다른 그룹 멤버십은 모두 무시됩니다.

!!! warning "Warning"

    사용자에게 기본 그룹이 없으면 이미지(또는 다음 지시어)는 `root` 그룹으로 실행됩니다.

    Windows에서는 내장 계정이 아니라면 먼저 사용자를 만들어야 합니다. Dockerfile의 일부로 `net user` 명령을 호출해 만들 수 있습니다.

```dockerfile
FROM microsoft/windowsservercore
# Create Windows user in the container
RUN net user /add patrick
# Set it for subsequent commands
USER patrick
```

## WORKDIR

```dockerfile
WORKDIR /path/to/workdir
```

`WORKDIR` 지시어는 Dockerfile에서 뒤따르는 모든 `RUN`, `CMD`, `ENTRYPOINT`, `COPY`, `ADD` 지시어의 작업 디렉터리를 설정합니다. `WORKDIR`이 없으면 뒤따르는 Dockerfile 지시어에서 사용되지 않더라도 만들어집니다.

`WORKDIR` 지시어는 Dockerfile에서 여러 번 사용할 수 있습니다. 상대 경로를 제공하면 이전 `WORKDIR` 지시어의 경로를 기준으로 합니다. 예를 들면 다음과 같습니다.

```dockerfile
WORKDIR /a
WORKDIR b
WORKDIR c
RUN pwd
```

이 Dockerfile에서 마지막 `pwd` 명령의 출력은 `/a/b/c`입니다.

`WORKDIR` 지시어는 앞에서 `ENV`로 설정한 환경 변수를 해석할 수 있습니다. Dockerfile에서 명시적으로 설정한 환경 변수만 사용할 수 있습니다. 예를 들면 다음과 같습니다.

```dockerfile
ENV DIRPATH=/path
WORKDIR $DIRPATH/$DIRNAME
RUN pwd
```

이 Dockerfile에서 마지막 `pwd` 명령의 출력은 `/path/$DIRNAME`입니다.

지정하지 않으면 기본 작업 디렉터리는 `/`입니다. 실제로는 Dockerfile을 처음부터(`FROM scratch`) 빌드하지 않는 한 사용 중인 베이스 이미지가 `WORKDIR`을 설정했을 가능성이 큽니다.

따라서 알 수 없는 디렉터리에서 의도치 않은 작업이 일어나지 않도록 `WORKDIR`을 명시적으로 설정하는 것이 모범 사례입니다.

## ARG

```dockerfile
ARG <name>[=<default value>] [<name>[=<default value>]...]
```

`ARG` 지시어는 사용자가 빌드 시점에 `docker build` 명령에서 `--build-arg <varname>=<value>` 플래그로 빌더에 전달할 수 있는 변수를 정의합니다. 이 변수는 `FROM`, `ENV`, `WORKDIR` 등 뒤따르는 지시어에서 `${VAR}`나 `$VAR` 템플릿 문법으로 사용할 수 있습니다. 뒤따르는 모든 `RUN` 지시어에도 빌드 시점 환경 변수로 전달됩니다.

`ENV`와 달리 `ARG` 변수는 이미지에 포함되지 않으며 최종 컨테이너에서 사용할 수 없습니다.

!!! warning "Warning"

    사용자 자격 증명이나 API 토큰 같은 시크릿을 전달하는 데 빌드 인수를 사용하는 것은 권장되지 않습니다. 빌드 인수는 `docker history` 명령과 `max` 모드 출처 증명에서 볼 수 있으며, Buildx GitHub Actions를 사용하고 GitHub 저장소가 공개되어 있으면 출처 증명이 기본적으로 이미지에 첨부됩니다.

    이미지를 빌드할 때 시크릿을 안전하게 사용하는 방법은 [`RUN --mount=type=secret`](#run---mounttypesecret) 절을 참고하세요.

Dockerfile에는 하나 이상의 `ARG` 지시어를 포함할 수 있습니다. 예를 들어 다음은 유효한 Dockerfile입니다.

```dockerfile
FROM busybox
ARG user1
ARG buildno
# ...
```

### 기본값

`ARG` 지시어에는 선택적으로 기본값을 포함할 수 있습니다.

```dockerfile
FROM busybox
ARG user1=someuser
ARG buildno=1
# ...
```

`ARG` 지시어에 기본값이 있고 빌드 시점에 전달된 값이 없으면 빌더는 기본값을 사용합니다.

### 범위

`ARG` 변수는 Dockerfile에서 선언된 줄부터 효력이 생깁니다. 예를 들어 다음 Dockerfile을 살펴보세요.

```dockerfile
FROM busybox
USER ${username:-some_user}
ARG username
USER $username
# ...
```

사용자는 다음을 호출해 이 파일을 빌드합니다.

```console
$ docker build --build-arg username=what_user .
```

- 2번째 줄의 `USER` 지시어는 `username` 변수가 아직 선언되지 않았으므로 대체 값 `some_user`로 평가됩니다.
- `username` 변수는 3번째 줄에서 선언되며, 그 지점부터 Dockerfile 지시어에서 참조할 수 있습니다.
- 4번째 줄의 `USER` 지시어는 `what_user`로 평가됩니다. 그 시점에 `username` 인수는 명령줄에서 전달된 `what_user` 값을 가지기 때문입니다. `ARG` 지시어로 정의하기 전에 변수를 사용하면 빈 문자열이 됩니다.

빌드 단계 안에서 선언한 `ARG` 변수는 그 단계를 기반으로 하는 다른 단계에 자동으로 상속됩니다. 관련 없는 빌드 단계는 변수에 접근할 수 없습니다. 서로 다른 여러 단계에서 인수를 사용하려면 각 단계에 `ARG` 지시어를 포함하거나, 변수를 선언한 같은 Dockerfile의 공유 베이스 단계를 모두 기반으로 해야 합니다.

자세한 내용은 [변수 범위](../build/building/variables.md#scoping)를 참고하세요.

### ARG 변수 사용하기

`ARG`나 `ENV` 지시어를 사용해 `RUN` 지시어에서 사용할 수 있는 변수를 지정할 수 있습니다. `ENV` 지시어로 정의한 환경 변수는 항상 같은 이름의 `ARG` 지시어를 재정의합니다. `ENV`와 `ARG` 지시어가 있는 다음 Dockerfile을 살펴보세요.

```dockerfile
FROM ubuntu
ARG CONT_IMG_VER
ENV CONT_IMG_VER=v1.0.0
RUN echo $CONT_IMG_VER
```

이 이미지를 다음 명령으로 빌드한다고 가정합니다.

```console
$ docker build --build-arg CONT_IMG_VER=v2.0.1 .
```

이 경우 `RUN` 지시어는 사용자가 전달한 `ARG` 설정 `v2.0.1` 대신 `v1.0.0`을 사용합니다. 이 동작은 지역 범위 변수가 정의된 지점부터, 인수로 전달되거나 환경에서 상속된 변수를 재정의하는 셸 스크립트와 비슷합니다.

위의 예를 사용하되 `ENV` 지정을 다르게 하면 `ARG`와 `ENV` 지시어 사이에 더 유용한 상호 작용을 만들 수 있습니다.

```dockerfile
FROM ubuntu
ARG CONT_IMG_VER
ENV CONT_IMG_VER=${CONT_IMG_VER:-v1.0.0}
RUN echo $CONT_IMG_VER
```

`ARG` 지시어와 달리 `ENV` 값은 항상 빌드된 이미지에 유지됩니다. `--build-arg` 플래그 없는 docker build를 살펴보세요.

```console
$ docker build .
```

이 Dockerfile 예를 사용하면 `CONT_IMG_VER`는 여전히 이미지에 유지되지만, 3번째 줄에서 `ENV` 지시어가 설정한 기본값이므로 그 값은 `v1.0.0`입니다.

이 예의 변수 확장 기법을 사용하면 `ENV` 지시어를 활용해 명령줄에서 인수를 전달하고 최종 이미지에 유지할 수 있습니다. 변수 확장은 [제한된 Dockerfile 지시어](#environment-replacement)에서만 지원됩니다.

### 미리 정의된 ARG

Docker에는 Dockerfile에 해당 `ARG` 지시어가 없어도 사용할 수 있는 미리 정의된 `ARG` 변수 집합이 있습니다.

- `HTTP_PROXY`
- `http_proxy`
- `HTTPS_PROXY`
- `https_proxy`
- `FTP_PROXY`
- `ftp_proxy`
- `NO_PROXY`
- `no_proxy`
- `ALL_PROXY`
- `all_proxy`

이 변수를 사용하려면 명령줄에서 `--build-arg` 플래그로 전달합니다. 예를 들면 다음과 같습니다.

```console
$ docker build --build-arg HTTPS_PROXY=https://my-proxy.example.com .
```

기본적으로 이 미리 정의된 변수는 `docker history`의 출력에서 제외됩니다. 제외하면 `HTTP_PROXY` 변수에 든 민감한 인증 정보가 실수로 유출될 위험이 줄어듭니다.

예를 들어 `--build-arg HTTP_PROXY=http://user:pass@proxy.lon.example.com`을 사용해 다음 Dockerfile을 빌드한다고 합시다.

```dockerfile
FROM ubuntu
RUN echo "Hello World"
```

이 경우 `HTTP_PROXY` 변수의 값은 `docker history`에서 볼 수 없으며 캐시되지 않습니다. 위치를 옮겨 프록시 서버가 `http://user:pass@proxy.sfo.example.com`으로 바뀌더라도 뒤따르는 빌드에서 캐시 미스가 발생하지 않습니다.

이 동작을 재정의해야 한다면 다음과 같이 Dockerfile에 `ARG` 문을 추가하면 됩니다.

```dockerfile
FROM ubuntu
ARG HTTP_PROXY
RUN echo "Hello World"
```

이 Dockerfile을 빌드하면 `HTTP_PROXY`가 `docker history`에 보존되며, 그 값을 바꾸면 빌드 캐시가 무효화됩니다.

### 전역 범위의 자동 플랫폼 ARG

이 기능은 [BuildKit](../build/buildkit/index.md) 백엔드를 사용할 때만 사용할 수 있습니다.

BuildKit은 빌드를 수행하는 노드의 플랫폼(빌드 플랫폼)과 결과 이미지의 플랫폼(대상 플랫폼)에 대한 정보를 담은 미리 정의된 `ARG` 변수 집합을 지원합니다. 대상 플랫폼은 `docker build`의 `--platform` 플래그로 지정할 수 있습니다.

다음 `ARG` 변수가 자동으로 설정됩니다.

- `TARGETPLATFORM` - 빌드 결과의 플랫폼. 예: `linux/amd64`, `linux/arm/v7`, `windows/amd64`.
- `TARGETOS` - TARGETPLATFORM의 OS 구성 요소
- `TARGETARCH` - TARGETPLATFORM의 아키텍처 구성 요소
- `TARGETVARIANT` - TARGETPLATFORM의 변형 구성 요소
- `BUILDPLATFORM` - 빌드를 수행하는 노드의 플랫폼
- `BUILDOS` - BUILDPLATFORM의 OS 구성 요소
- `BUILDARCH` - BUILDPLATFORM의 아키텍처 구성 요소
- `BUILDVARIANT` - BUILDPLATFORM의 변형 구성 요소

이 인수들은 전역 범위에서 정의되므로 빌드 단계 안이나 `RUN` 명령에서 자동으로 사용할 수 없습니다. 이 인수 가운데 하나를 빌드 단계 안에 노출하려면 값 없이 다시 정의합니다.

예를 들면 다음과 같습니다.

```dockerfile
FROM alpine
ARG TARGETPLATFORM
RUN echo "I'm building for $TARGETPLATFORM"
```

### BuildKit 내장 빌드 인수

| 인수 | 유형 | 설명 |
|---|---|---|
| `BUILDKIT_BUILD_NAME` | String | [`buildx history` 명령](https://docs.docker.com/reference/cli/docker/buildx/history/)과 [Docker Desktop Builds 뷰](https://docs.docker.com/desktop/use-desktop/builds/)에 표시되는 빌드 이름을 재정의합니다. |
| `BUILDKIT_CACHE_MOUNT_NS` | String | 선택적 캐시 ID 네임스페이스를 설정합니다. |
| `BUILDKIT_CONTEXT_KEEP_GIT_DIR` | Bool | Git 컨텍스트가 `.git` 디렉터리를 유지하게 합니다. |
| `BUILDKIT_DISABLE_ONBUILD` | Bool | 모든 베이스 이미지와 단계의 [`ONBUILD`](#onbuild) 트리거를 건너뜁니다. 보안 경계가 아닙니다. `# syntax=`로 선택한 사용자 지정 프런트엔드는 이를 무시할 수 있습니다. |
| `BUILDKIT_GIT_ADVICE` | Bool | BuildKit이 관리하는 Git 작업의 Git 조언 메시지를 표시합니다. 기본값은 `false`입니다. |
| `BUILDKIT_GIT_DEBUG_COMMANDS` | Bool | Git 컨텍스트와 `ADD` 소스에 대해 실행된 Git 명령을 빌드 로그에 출력합니다. 기본값은 `false`입니다. |
| `BUILDKIT_INLINE_CACHE`[^2] | Bool | 이미지 구성에 캐시 메타데이터를 인라인으로 넣을지 여부입니다. |
| `BUILDKIT_MULTI_PLATFORM` | Bool | 다중 플랫폼 출력인지와 상관없이 결정적인 출력을 사용하도록 선택합니다. |
| `BUILDKIT_SANDBOX_HOSTNAME` | String | 호스트 이름을 설정합니다(기본값 `buildkitsandbox`). |
| `BUILDKIT_SYNTAX` | String | 프런트엔드 이미지를 설정합니다. `dockerfile.v0`으로 설정하면 Dockerfile의 `# syntax=` 지시자를 무시하고 대신 내장 프런트엔드를 사용합니다. |
| `SOURCE_DATE_EPOCH` | Int | 생성되는 이미지와 레이어의 Unix 타임스탬프를 설정합니다. 자세한 정보는 [재현 가능한 빌드](https://reproducible-builds.org/docs/source-date-epoch/)를 참고하세요. Dockerfile 1.5, BuildKit 0.11부터 지원됩니다. |

#### 예: `.git` 디렉터리 유지하기

Git 컨텍스트를 사용하면 체크아웃할 때 `.git` 디렉터리가 유지되지 않습니다. 빌드 중에 git 정보를 가져오려 한다면 이 디렉터리를 유지하는 것이 유용할 수 있습니다.

```dockerfile
# syntax=docker/dockerfile:1
FROM alpine
WORKDIR /src
RUN --mount=target=. \
  make REVISION=$(git rev-parse HEAD) build
```

```console
$ docker build --build-arg BUILDKIT_CONTEXT_KEEP_GIT_DIR=1 https://github.com/user/repo.git#main
```

### 빌드 캐싱에 미치는 영향

`ARG` 변수는 `ENV` 변수처럼 빌드된 이미지에 유지되지 않습니다. 하지만 `ARG` 변수는 비슷한 방식으로 빌드 캐시에 영향을 줍니다. Dockerfile이 정의한 `ARG` 변수의 값이 이전 빌드와 다르면, 정의할 때가 아니라 처음 사용할 때 "캐시 미스"가 발생합니다. 특히 `ARG` 지시어 뒤의 모든 `RUN` 지시어는 `ARG` 변수를 (환경 변수로) 암시적으로 사용하므로 캐시 미스를 일으킬 수 있습니다. 미리 정의된 모든 `ARG` 변수는 Dockerfile에 일치하는 `ARG` 문이 없는 한 캐싱에서 제외됩니다.

예를 들어 다음 두 Dockerfile을 살펴보세요.

```dockerfile
FROM ubuntu
ARG CONT_IMG_VER
RUN echo $CONT_IMG_VER
```

```dockerfile
FROM ubuntu
ARG CONT_IMG_VER
RUN echo hello
```

명령줄에 `--build-arg CONT_IMG_VER=<value>`를 지정하면 두 경우 모두 2번째 줄의 지정은 캐시 미스를 일으키지 않고, 3번째 줄이 캐시 미스를 일으킵니다. `ARG CONT_IMG_VER`는 `RUN` 줄이 `CONT_IMG_VER=<value> echo hello`를 실행하는 것과 같다고 식별되게 하므로, `<value>`가 바뀌면 캐시 미스가 발생합니다.

같은 명령줄에서 또 다른 예를 살펴보세요.

```dockerfile
FROM ubuntu
ARG CONT_IMG_VER
ENV CONT_IMG_VER=$CONT_IMG_VER
RUN echo $CONT_IMG_VER
```

이 예에서는 3번째 줄에서 캐시 미스가 발생합니다. `ENV`에 있는 변수의 값이 `ARG` 변수를 참조하고 그 변수가 명령줄을 통해 바뀌기 때문입니다. 이 예에서 `ENV` 명령은 이미지에 그 값이 포함되게 합니다.

다음 Dockerfile처럼 `ENV` 지시어가 같은 이름의 `ARG` 지시어를 재정의하는 경우를 살펴보세요.

```dockerfile
FROM ubuntu
ARG CONT_IMG_VER
ENV CONT_IMG_VER=hello
RUN echo $CONT_IMG_VER
```

`CONT_IMG_VER`의 값이 상수(`hello`)이므로 3번째 줄은 캐시 미스를 일으키지 않습니다. 그 결과 `RUN`(4번째 줄)에서 사용하는 환경 변수와 값은 빌드 사이에 바뀌지 않습니다.

## ONBUILD

```dockerfile
ONBUILD <INSTRUCTION>
```

`ONBUILD` 지시어는 나중에 이미지가 다른 빌드의 베이스로 사용될 때 실행될 트리거 지시어를 이미지에 추가합니다. 트리거는 하위 Dockerfile의 `FROM` 지시어 바로 뒤에 삽입된 것처럼 하위 빌드의 컨텍스트에서 실행됩니다.

애플리케이션 빌드 환경이나 사용자별 구성으로 사용자 지정할 수 있는 데몬처럼, 다른 이미지를 빌드하는 베이스로 사용할 이미지를 빌드할 때 유용합니다.

예를 들어 이미지가 재사용 가능한 Python 애플리케이션 빌더라면, 애플리케이션 소스 코드를 특정 디렉터리에 추가해야 하고 그 뒤에 빌드 스크립트를 호출해야 할 수 있습니다. 아직 애플리케이션 소스 코드에 접근할 수 없고 애플리케이션 빌드마다 소스 코드가 다르므로 지금 `ADD`와 `RUN`을 호출할 수는 없습니다. 애플리케이션 개발자에게 복사해 붙여 넣을 상용구 Dockerfile을 제공할 수도 있지만, 애플리케이션별 코드와 섞이므로 비효율적이고 오류가 나기 쉬우며 업데이트하기 어렵습니다.

해결책은 `ONBUILD`를 사용해 나중에 다음 빌드 단계에서 실행할 지시어를 미리 등록하는 것입니다.

동작 방식은 다음과 같습니다.

1. 빌더는 `ONBUILD` 지시어를 만나면 빌드 중인 이미지의 메타데이터에 트리거를 추가합니다. 이 지시어는 그 밖에 현재 빌드에 영향을 주지 않습니다.
2. 빌드가 끝나면 모든 트리거의 목록이 이미지 매니페스트의 `OnBuild` 키 아래에 저장됩니다. `docker inspect` 명령으로 검사할 수 있습니다.
3. 나중에 `FROM` 지시어를 사용해 이 이미지를 새 빌드의 베이스로 사용할 수 있습니다. `FROM` 지시어를 처리하는 과정에서 하위 빌더는 `ONBUILD` 트리거를 찾아 등록된 순서대로 실행합니다. 트리거 가운데 하나라도 실패하면 `FROM` 지시어가 중단되고 빌드가 실패합니다. 모든 트리거가 성공하면 `FROM` 지시어가 완료되고 빌드가 평소처럼 계속됩니다.
4. 트리거는 실행된 뒤 최종 이미지에서 지워집니다. 다시 말해 "손자" 빌드에는 상속되지 않습니다.

예를 들어 다음과 같은 것을 추가할 수 있습니다.

```dockerfile
ONBUILD ADD . /app/src
ONBUILD RUN /usr/local/bin/python-build --dir /app/src
```

### 단계, 이미지, 컨텍스트에서 복사하거나 마운트하기

Dockerfile 문법 1.11부터 다른 단계, 이미지, 빌드 컨텍스트의 파일을 복사하거나 마운트하는 지시어와 함께 `ONBUILD`를 사용할 수 있습니다. 예를 들면 다음과 같습니다.

```dockerfile
# syntax=docker/dockerfile:1.11
FROM alpine AS baseimage
ONBUILD COPY --from=build /usr/bin/app /app
ONBUILD RUN --mount=from=config,target=/opt/appconfig ...
```

`from`의 소스가 빌드 단계이면 `ONBUILD`가 트리거되는 Dockerfile에 그 단계가 정의되어 있어야 합니다. 이름 있는 컨텍스트이면 그 컨텍스트를 하위 빌드에 전달해야 합니다.

### ONBUILD 제한 사항

- `ONBUILD ONBUILD`로 `ONBUILD` 지시어를 연결하는 것은 허용되지 않습니다.
- `ONBUILD` 지시어는 `FROM`이나 `MAINTAINER` 지시어를 트리거할 수 없습니다.

## STOPSIGNAL

```dockerfile
STOPSIGNAL signal
```

`STOPSIGNAL` 지시어는 종료하도록 컨테이너에 보낼 시스템 호출 시그널을 설정합니다. 이 시그널은 `SIGKILL`처럼 `SIG<NAME>` 형식의 시그널 이름이거나, `9`처럼 커널의 시스템 호출 테이블 위치와 일치하는 부호 없는 숫자일 수 있습니다. 정의하지 않으면 기본값은 `SIGTERM`입니다.

`STOPSIGNAL`은 `docker stop`이 보내는 시그널(그리고 Docker 데몬이 컨테이너를 중지할 때 보내는 시그널)에 적용됩니다. `STOPSIGNAL` 설정과 상관없이 프로세스에 `SIGINT`를 직접 보내는 Ctrl+C 같은 키보드 단축키가 보내는 시그널에는 영향을 주지 않습니다.

이미지의 기본 중지 시그널은 `docker run`과 `docker create`의 `--stop-signal` 플래그를 사용해 컨테이너별로 재정의할 수 있습니다.

## HEALTHCHECK

`HEALTHCHECK` 지시어에는 두 가지 형식이 있습니다.

- `HEALTHCHECK [OPTIONS] CMD command`(컨테이너 안에서 명령을 실행해 컨테이너 상태를 확인)
- `HEALTHCHECK NONE`(베이스 이미지에서 상속된 상태 확인을 비활성화)

`HEALTHCHECK` 지시어는 컨테이너가 여전히 동작하는지 확인하기 위해 컨테이너를 테스트하는 방법을 Docker에 알려 줍니다. 서버 프로세스는 여전히 실행 중이지만 웹 서버가 무한 루프에 빠져 새 연결을 처리하지 못하는 경우 같은 상황을 감지할 수 있습니다.

컨테이너에 상태 확인이 지정되어 있으면 일반 상태 외에 건강 상태(health status)도 가집니다. 이 상태는 처음에 `starting`입니다. 상태 확인을 통과할 때마다 (이전 상태가 무엇이었든) `healthy`가 됩니다. 일정 횟수 연속으로 실패하면 `unhealthy`가 됩니다.

`CMD` 앞에 올 수 있는 옵션은 다음과 같습니다.

- `--interval=DURATION`(기본값: `30s`)
- `--timeout=DURATION`(기본값: `30s`)
- `--start-period=DURATION`(기본값: `0s`)
- `--start-interval=DURATION`(기본값: `5s`)
- `--retries=N`(기본값: `3`)

상태 확인은 컨테이너가 시작되고 **interval**초 뒤에 처음 실행되고, 그다음에는 이전 확인이 완료될 때마다 **interval**초 뒤에 다시 실행됩니다. **start period** 동안에는 상태 확인이 대신 **start interval** 빈도로 실행됩니다.

한 번의 확인이 **timeout**초보다 오래 걸리면 확인에 실패한 것으로 간주합니다. 확인을 수행하는 프로세스는 `SIGKILL`로 즉시 중지됩니다.

상태 확인이 **retries**회 연속으로 실패해야 컨테이너가 `unhealthy`로 간주됩니다.

**start period**는 부트스트랩에 시간이 필요한 컨테이너에 초기화 시간을 제공합니다. 이 기간의 프로브 실패는 최대 재시도 횟수에 포함되지 않습니다. 하지만 시작 기간 중에 상태 확인이 성공하면 컨테이너가 시작된 것으로 간주되며, 이후의 모든 연속 실패는 최대 재시도 횟수에 포함됩니다.

**start interval**은 시작 기간 동안의 상태 확인 사이의 시간입니다. 이 옵션에는 Docker Engine 버전 25.0 이상이 필요합니다.

Dockerfile에는 `HEALTHCHECK` 지시어가 하나만 있을 수 있습니다. 둘 이상 나열하면 마지막 `HEALTHCHECK`만 적용됩니다.

`CMD` 키워드 뒤의 명령은 셸 명령(예: `HEALTHCHECK CMD /bin/check-running`)이거나 exec 배열(다른 Dockerfile 명령과 마찬가지, 자세한 내용은 `ENTRYPOINT` 등을 참고)일 수 있습니다.

명령의 종료 상태는 컨테이너의 건강 상태를 나타냅니다. 가능한 값은 다음과 같습니다.

- 0: success - 컨테이너가 정상이며 사용할 준비가 되었습니다.
- 1: unhealthy - 컨테이너가 올바르게 동작하지 않습니다.
- 2: reserved - 이 종료 코드는 사용하지 마세요.

예를 들어 웹 서버가 3초 안에 사이트의 메인 페이지를 제공할 수 있는지 약 5분마다 확인하려면 다음과 같이 합니다.

```dockerfile
HEALTHCHECK --interval=5m --timeout=3s \
  CMD curl -f http://localhost/ || exit 1
```

실패하는 프로브를 디버깅하는 데 도움이 되도록, 명령이 stdout이나 stderr에 쓴 출력 텍스트(UTF-8 인코딩)는 건강 상태에 저장되며 `docker inspect`로 조회할 수 있습니다. 이런 출력은 짧게 유지해야 합니다(현재 처음 4096바이트만 저장됩니다).

컨테이너의 건강 상태가 바뀌면 새 상태와 함께 `health_status` 이벤트가 생성됩니다.

## SHELL

```dockerfile
SHELL ["executable", "parameters"]
```

`SHELL` 지시어를 사용하면 명령의 셸 형식에 사용하는 기본 셸을 재정의할 수 있습니다. 기본 셸은 Linux에서 `["/bin/sh", "-c"]`이고 Windows에서 `["cmd", "/S", "/C"]`입니다. `SHELL` 지시어는 Dockerfile에서 JSON 형식으로 작성해야 합니다.

`SHELL` 지시어는 흔히 쓰이면서 서로 꽤 다른 두 네이티브 셸 `cmd`와 `powershell`이 있고 `sh`를 비롯한 대체 셸도 사용할 수 있는 Windows에서 특히 유용합니다.

`SHELL` 지시어는 여러 번 나올 수 있습니다. 각 `SHELL` 지시어는 이전의 모든 `SHELL` 지시어를 재정의하며 뒤따르는 모든 지시어에 영향을 줍니다. 예를 들면 다음과 같습니다.

```dockerfile
FROM microsoft/windowsservercore

# Executed as cmd /S /C echo default
RUN echo default

# Executed as cmd /S /C powershell -command Write-Host default
RUN powershell -command Write-Host default

# Executed as powershell -command Write-Host hello
SHELL ["powershell", "-command"]
RUN Write-Host hello

# Executed as cmd /S /C echo hello
SHELL ["cmd", "/S", "/C"]
RUN echo hello
```

Dockerfile에서 셸 형식을 사용할 때 `SHELL` 지시어의 영향을 받을 수 있는 지시어는 `RUN`, `CMD`, `ENTRYPOINT`입니다.

다음 예는 Windows에서 흔히 볼 수 있는 패턴으로, `SHELL` 지시어를 사용해 간소화할 수 있습니다.

```dockerfile
RUN powershell -command Execute-MyCmdlet -param1 "c:\foo.txt"
```

빌더가 호출하는 명령은 다음과 같습니다.

```powershell
cmd /S /C powershell -command Execute-MyCmdlet -param1 "c:\foo.txt"
```

이는 두 가지 이유로 비효율적입니다. 첫째, 불필요한 `cmd.exe` 명령 처리기(셸)가 호출됩니다. 둘째, 셸 형식의 각 `RUN` 지시어 앞에 추가로 `powershell -command`를 붙여야 합니다.

이를 더 효율적으로 만들려면 두 메커니즘 가운데 하나를 사용할 수 있습니다. 하나는 다음과 같이 `RUN` 명령의 JSON 형식을 사용하는 것입니다.

```dockerfile
RUN ["powershell", "-command", "Execute-MyCmdlet", "-param1 \"c:\\foo.txt\""]
```

JSON 형식은 모호하지 않고 불필요한 `cmd.exe`를 사용하지 않지만, 큰따옴표와 이스케이프 때문에 더 장황합니다. 다른 메커니즘은 `SHELL` 지시어와 셸 형식을 사용하는 것으로, 특히 `escape` 파서 지시자와 결합하면 Windows 사용자에게 더 자연스러운 문법이 됩니다.

```dockerfile
# escape=`

FROM microsoft/nanoserver
SHELL ["powershell","-command"]
RUN New-Item -ItemType Directory C:\Example
ADD Execute-MyCmdlet.ps1 c:\example\
RUN c:\example\Execute-MyCmdlet -sample 'hello world'
```

결과는 다음과 같습니다.

```console
PS E:\myproject> docker build -t shell .

Sending build context to Docker daemon 4.096 kB
Step 1/5 : FROM microsoft/nanoserver
 ---> 22738ff49c6d
Step 2/5 : SHELL powershell -command
 ---> Running in 6fcdb6855ae2
 ---> 6331462d4300
Removing intermediate container 6fcdb6855ae2
Step 3/5 : RUN New-Item -ItemType Directory C:\Example
 ---> Running in d0eef8386e97


    Directory: C:\


Mode         LastWriteTime              Length Name
----         -------------              ------ ----
d-----       10/28/2016  11:26 AM              Example


 ---> 3f2fbf1395d9
Removing intermediate container d0eef8386e97
Step 4/5 : ADD Execute-MyCmdlet.ps1 c:\example\
 ---> a955b2621c31
Removing intermediate container b825593d39fc
Step 5/5 : RUN c:\example\Execute-MyCmdlet 'hello world'
 ---> Running in be6d8e63fe75
hello world
 ---> 8e559e9bf424
Removing intermediate container be6d8e63fe75
Successfully built 8e559e9bf424
PS E:\myproject>
```

`SHELL` 지시어는 셸이 동작하는 방식을 수정하는 데도 사용할 수 있습니다. 예를 들어 Windows에서 `SHELL cmd /S /C /V:ON|OFF`를 사용하면 지연된 환경 변수 확장의 의미를 수정할 수 있습니다.

`zsh`, `csh`, `tcsh` 등 대체 셸이 필요하다면 Linux에서도 `SHELL` 지시어를 사용할 수 있습니다.

## Here-Document

Here-document를 사용하면 뒤따르는 Dockerfile 줄을 `RUN`이나 `COPY` 명령의 입력으로 리디렉션할 수 있습니다. 이런 명령에 [here-document](https://pubs.opengroup.org/onlinepubs/9699919799/utilities/V3_chap02.html#tag_18_07_04)가 포함되어 있으면 Dockerfile은 here-doc 구분자만 있는 줄이 나올 때까지의 다음 줄들을 같은 명령의 일부로 간주합니다.

### 예: 여러 줄 스크립트 실행하기

```dockerfile
# syntax=docker/dockerfile:1
FROM debian
RUN <<EOT bash
  set -ex
  apt-get update
  apt-get install -y vim
EOT
```

명령에 here-document만 들어 있으면 그 내용은 기본 셸로 평가됩니다.

```dockerfile
# syntax=docker/dockerfile:1
FROM debian
RUN <<EOT
  mkdir -p foo/bar
EOT
```

또는 셔뱅 헤더를 사용해 인터프리터를 정의할 수 있습니다.

```dockerfile
# syntax=docker/dockerfile:1
FROM python:3.6
RUN <<EOT
#!/usr/bin/env python
print("hello world")
EOT
```

더 복잡한 예에서는 여러 here-document를 사용할 수 있습니다.

```dockerfile
# syntax=docker/dockerfile:1
FROM alpine
RUN <<FILE1 cat > file1 && <<FILE2 cat > file2
I am
first
FILE1
I am
second
FILE2
```

### 예: 인라인 파일 만들기

`COPY` 지시어에서는 소스 매개변수를 here-doc 표시자로 바꿔 here-document의 내용을 파일에 직접 쓸 수 있습니다. 다음 예는 `COPY` 지시어를 사용해 `hello world`가 들어 있는 `greeting.txt` 파일을 만듭니다.

```dockerfile
# syntax=docker/dockerfile:1
FROM alpine
COPY <<EOF greeting.txt
hello world
EOF
```

일반적인 here-doc의 [변수 확장 규칙과 탭 제거 규칙](https://pubs.opengroup.org/onlinepubs/9699919799/utilities/V3_chap02.html#tag_18_07_04)이 적용됩니다. 다음 예는 here-document와 함께 `COPY` 지시어를 사용해 `hello.sh` 스크립트 파일을 만드는 작은 Dockerfile을 보여 줍니다.

```dockerfile
# syntax=docker/dockerfile:1
FROM alpine
ARG FOO=bar
COPY <<-EOT /script.sh
  echo "hello ${FOO}"
EOT
ENTRYPOINT ash /script.sh
```

이 경우 `COPY` 지시어가 실행될 때 변수가 확장되므로 파일 스크립트는 "hello bar"를 출력합니다.

```console
$ docker build -t heredoc .
$ docker run heredoc
hello bar
```

대신 here-document 단어 `EOT`의 일부라도 따옴표로 묶으면 변수가 빌드 시점에 확장되지 않습니다.

```dockerfile
# syntax=docker/dockerfile:1
FROM alpine
ARG FOO=bar
COPY <<-"EOT" /script.sh
  echo "hello ${FOO}"
EOT
ENTRYPOINT ash /script.sh
```

여기서 `ARG FOO=bar`는 불필요하므로 제거할 수 있다는 점에 유의하세요. 변수는 스크립트가 호출되는 런타임에 해석됩니다.

```console
$ docker build -t heredoc .
$ docker run -e FOO=world heredoc
hello world
```

## Dockerfile 예제

Dockerfile의 예제는 다음을 참고하세요.

- [빌드 모범 사례 페이지](../build/building/best-practices.md)
- ["시작하기" 튜토리얼](../get-started/index.md)
- [언어별 시작 가이드](https://docs.docker.com/guides/language/)

[^1]: 필수 값
[^2]: Docker에 통합된 [BuildKit](../build/buildkit/index.md#getting-started)과 `docker buildx build`용
