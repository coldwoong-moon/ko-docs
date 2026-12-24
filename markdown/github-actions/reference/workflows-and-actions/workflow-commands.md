<!-- 원문: https://docs.github.com/en/actions/reference/workflows-and-actions/workflow-commands | GitHub Actions  | 라이선스: CC BY 4.0 | 번역 상태: 완료 -->

# GitHub Actions 워크플로 명령

워크플로나 액션의 코드에서 셸 명령을 실행할 때 워크플로 명령을 사용할 수 있습니다.

## 워크플로 명령 정보

액션은 러너 머신과 통신해 환경 변수를 설정하고, 다른 액션에서 사용하는 값을 출력하고, 출력 로그에 디버그 메시지를 추가하고, 기타 작업을 수행할 수 있습니다.

대부분의 워크플로 명령은 `echo` 명령을 특정 형식으로 사용하며, 다른 명령은 파일에 써서 호출합니다. 자세한 내용은 [환경 파일](#environment-files)을 참고하세요.

### 워크플로 명령의 예

=== "Bash"

    ```bash
    echo "::workflow-command parameter1={data},parameter2={data}::{command value}"
    ```

=== "PowerShell"

    ```powershell
    Write-Output "::workflow-command parameter1={data},parameter2={data}::{command value}"
    ```

!!! note "Note"

    워크플로 명령과 매개변수 이름은 대소문자를 구분하지 않습니다.

!!! warning "Warning"

    Command Prompt를 사용하는 경우 워크플로 명령을 사용할 때 큰따옴표 문자(`"`)를 생략하세요.

## 워크플로 명령을 사용해 툴킷 함수에 액세스하기

[actions/toolkit](https://github.com/actions/toolkit)에는 워크플로 명령으로 실행할 수 있는 여러 함수가 포함되어 있습니다. YAML 파일 내에서 워크플로 명령을 실행하려면 `::` 구문을 사용하세요. 그러면 이러한 명령이 `stdout`을 통해 러너로 전송됩니다.

예를 들어 아래와 같이 코드를 사용해 오류 어노테이션을 만드는 대신,

```javascript
core.error('Missing semicolon', {file: 'app.js', startLine: 1})
```

### 예: 오류에 대한 어노테이션 만들기

워크플로에서 `error` 명령을 사용해 같은 오류 어노테이션을 만들 수 있습니다.

=== "Bash"

    ```yaml
          - name: Create annotation for build error
            run: echo "::error file=app.js,line=1::Missing semicolon"
    ```

=== "PowerShell"

    ```yaml
          - name: Create annotation for build error
            run: Write-Output "::error file=app.js,line=1::Missing semicolon"
    ```

다음 표는 워크플로 내에서 사용할 수 있는 툴킷 함수를 보여 줍니다.

| 툴킷 함수 | 해당하는 워크플로 명령 |
| ----------------- |  ------------- |
| `core.addPath`    | 환경 파일 `GITHUB_PATH`를 사용해 액세스 가능 |
| `core.debug`      | `debug` |
| `core.notice`     | `notice` |
| `core.error`      | `error` |
| `core.endGroup`   | `endgroup` |
| `core.exportVariable` | 환경 파일 `GITHUB_ENV`를 사용해 액세스 가능 |
| `core.getInput`   | 환경 변수 `INPUT_{NAME}`을 사용해 액세스 가능 |
| `core.getState`   | 환경 변수 `STATE_{NAME}`을 사용해 액세스 가능 |
| `core.isDebug`    | 환경 변수 `RUNNER_DEBUG`를 사용해 액세스 가능 |
| `core.summary` | 환경 파일 `GITHUB_STEP_SUMMARY`를 사용해 액세스 가능 |
| `core.saveState`  | 환경 파일 `GITHUB_STATE`를 사용해 액세스 가능 |
| `core.setCommandEcho` | `echo` |
| `core.setFailed`  | `::error`와 `exit 1`의 단축형으로 사용됨 |
| `core.setOutput`  | 환경 파일 `GITHUB_OUTPUT`을 사용해 액세스 가능 |
| `core.setSecret`  | `add-mask` |
| `core.startGroup` | `group` |
| `core.warning`    | `warning` |

## 디버그 메시지 설정하기

디버그 메시지를 로그에 출력합니다. 이 명령으로 설정한 디버그 메시지를 로그에서 보려면 값이 `true`인 `ACTIONS_STEP_DEBUG`라는 시크릿을 만들어야 합니다. 자세한 내용은 [디버그 로깅 활성화하기](../../how-tos/monitor-workflows/enable-debug-logging.md)를 참고하세요.

```text
::debug::{message}
```

### 예: 디버그 메시지 설정하기

=== "Bash"

    ```bash
    echo "::debug::Set the Octocat variable"
    ```

=== "PowerShell"

    ```powershell
    Write-Output "::debug::Set the Octocat variable"
    ```

## 알림 메시지 설정하기

알림 메시지를 만들고 로그에 출력합니다. 이 메시지는 리포지토리의 특정 파일과 메시지를 연결할 수 있는 어노테이션을 만듭니다. 선택적으로 메시지에서 파일 내의 위치를 지정할 수 있습니다.

```text
::notice file={name},line={line},endLine={endLine},title={title}::{message}
```

| 매개변수 | 값 | 필수 | 기본값 |
| :- | :- | :- | :- |
| `title` | 사용자 지정 제목 | 아니요 | 없음 |
| `file` | 파일 이름 | 아니요 | `.github` |
| `col` | 열 번호, 1부터 시작 | 아니요 | 없음 |
| `endColumn` | 끝 열 번호 | 아니요 | 없음 |
| `line` | 줄 번호, 1부터 시작 | 아니요 | `1` |
| `endLine` | 끝 줄 번호 | 아니요 | `1` |

### 예: 알림 메시지 설정하기

=== "Bash"

    ```bash
    echo "::notice file=app.js,line=1,col=5,endColumn=7::Missing semicolon"
    ```

=== "PowerShell"

    ```powershell
    Write-Output "::notice file=app.js,line=1,col=5,endColumn=7,title=YOUR-TITLE::Missing semicolon"
    ```

## 경고 메시지 설정하기

경고 메시지를 만들고 로그에 출력합니다. 이 메시지는 리포지토리의 특정 파일과 메시지를 연결할 수 있는 어노테이션을 만듭니다. 선택적으로 메시지에서 파일 내의 위치를 지정할 수 있습니다.

```text
::warning file={name},line={line},endLine={endLine},title={title}::{message}
```

| 매개변수 | 값 | 필수 | 기본값 |
| :- | :- | :- | :- |
| `title` | 사용자 지정 제목 | 아니요 | 없음 |
| `file` | 파일 이름 | 아니요 | `.github` |
| `col` | 열 번호, 1부터 시작 | 아니요 | 없음 |
| `endColumn` | 끝 열 번호 | 아니요 | 없음 |
| `line` | 줄 번호, 1부터 시작 | 아니요 | `1` |
| `endLine` | 끝 줄 번호 | 아니요 | `1` |

### 예: 경고 메시지 설정하기

=== "Bash"

    ```bash
    echo "::warning file=app.js,line=1,col=5,endColumn=7,title=YOUR-TITLE::Missing semicolon"
    ```

=== "PowerShell"

    ```powershell
    Write-Output "::warning file=app.js,line=1,col=5,endColumn=7,title=YOUR-TITLE::Missing semicolon"
    ```

## 오류 메시지 설정하기

오류 메시지를 만들고 로그에 출력합니다. 이 메시지는 리포지토리의 특정 파일과 메시지를 연결할 수 있는 어노테이션을 만듭니다. 선택적으로 메시지에서 파일 내의 위치를 지정할 수 있습니다.

```text
::error file={name},line={line},endLine={endLine},title={title}::{message}
```

| 매개변수 | 값 | 필수 | 기본값 |
| :- | :- | :- | :- |
| `title` | 사용자 지정 제목 | 아니요 | 없음 |
| `file` | 파일 이름 | 아니요 | `.github` |
| `col` | 열 번호, 1부터 시작 | 아니요 | 없음 |
| `endColumn` | 끝 열 번호 | 아니요 | 없음 |
| `line` | 줄 번호, 1부터 시작 | 아니요 | `1` |
| `endLine` | 끝 줄 번호 | 아니요 | `1` |

### 예: 오류 메시지 설정하기

=== "Bash"

    ```bash
    echo "::error file=app.js,line=1,col=5,endColumn=7,title=YOUR-TITLE::Missing semicolon"
    ```

=== "PowerShell"

    ```powershell
    Write-Output "::error file=app.js,line=1,col=5,endColumn=7,title=YOUR-TITLE::Missing semicolon"
    ```

## 로그 줄 그룹화하기

로그에 확장 가능한 그룹을 만듭니다. 그룹을 만들려면 `group` 명령을 사용하고 `title`을 지정하세요. `group`과 `endgroup` 명령 사이에 로그에 출력하는 모든 내용은 로그의 확장 가능한 항목 안에 중첩됩니다.

```text
::group::{title}
::endgroup::
```

### 예: 로그 줄 그룹화하기

=== "Bash"

    ```yaml
    jobs:
      bash-example:
        runs-on: ubuntu-latest
        steps:
          - name: Group of log lines
            run: |
                echo "::group::My title"
                echo "Inside group"
                echo "::endgroup::"
    ```

=== "PowerShell"

    ```yaml
    jobs:
      powershell-example:
        runs-on: windows-latest
        steps:
          - name: Group of log lines
            run: |
                Write-Output "::group::My title"
                Write-Output "Inside group"
                Write-Output "::endgroup::"
    ```

![워크플로 단계 로그의 스크린샷. 두 번째 줄 "My title"은 확장된 그룹입니다. 다음 줄 "Inside group"은 그 아래에 들여쓰기되어 있습니다.](../../../../github-actions/img/help/actions/actions-log-group.png)

## 로그에서 값 마스킹하기

```text
::add-mask::{value}
```

값을 마스킹하면 문자열이나 변수가 로그에 출력되지 않습니다. 공백으로 구분된 각 마스킹된 단어는 `*` 문자로 바뀝니다. 마스크의 `value`에는 환경 변수나 문자열을 사용할 수 있습니다. 이 작업은 작업마다 값별로 한 번씩 수행해야 합니다. 값을 마스킹하면 시크릿으로 취급되며 러너에서 수정됩니다. 예를 들어 값을 마스킹한 후에는 해당 값을 출력으로 설정할 수 없습니다.

### 예: 문자열 마스킹하기

로그에 `"Mona The Octocat"`을 출력하면 `"***"`가 표시됩니다.

=== "Bash"

    ```bash
    echo "::add-mask::Mona The Octocat"
    ```

=== "PowerShell"

    ```powershell
    Write-Output "::add-mask::Mona The Octocat"
    ```

!!! warning "Warning"

    빌드 로그에 시크릿을 출력하거나 다른 워크플로 명령에서 사용하기 전에 반드시 'add-mask'로 시크릿을 등록하세요.

### 예: 환경 변수 마스킹하기

로그에 변수 `MY_NAME`이나 값 `"Mona The Octocat"`을 출력하면 `"Mona The Octocat"` 대신 `"***"`가 표시됩니다.

=== "Bash"

    ```yaml
    jobs:
      bash-example:
        runs-on: ubuntu-latest
        env:
          MY_NAME: "Mona The Octocat"
        steps:
          - name: bash-version
            run: echo "::add-mask::$MY_NAME"
    ```

=== "PowerShell"

    ```yaml
    jobs:
      powershell-example:
        runs-on: windows-latest
        env:
          MY_NAME: "Mona The Octocat"
        steps:
          - name: powershell-version
            run: Write-Output "::add-mask::$env:MY_NAME"
    ```

### 예: 단일 작업 내에서 생성된 출력 마스킹하기

한 작업에서 다른 작업으로 시크릿을 전달할 필요가 없으면 다음과 같이 할 수 있습니다.

1. 시크릿을 생성합니다(출력하지 않음).
1. `add-mask`로 마스킹합니다.
1. `GITHUB_OUTPUT`을 사용해 작업 내의 다른 단계에서 시크릿을 사용할 수 있게 합니다.

=== "Bash"

    ```yaml
    on: push
    jobs:
      generate-a-secret-output:
        runs-on: ubuntu-latest
        steps:
          - id: sets-a-secret
            name: Generate, mask, and output a secret
            run: |
              the_secret=$((RANDOM))
              echo "::add-mask::$the_secret"
              echo "secret-number=$the_secret" >> "$GITHUB_OUTPUT"
          - name: Use that secret output (protected by a mask)
            run: |
              echo "the secret number is ${{ steps.sets-a-secret.outputs.secret-number }}"
    ```

=== "PowerShell"

    ```yaml
    on: push
    jobs:
      generate-a-secret-output:
        runs-on: ubuntu-latest
        steps:
          - id: sets-a-secret
            name: Generate, mask, and output a secret
            shell: pwsh
            run: |
              Set-Variable -Name TheSecret -Value (Get-Random)
              Write-Output "::add-mask::$TheSecret"
              "secret-number=$TheSecret" >> $env:GITHUB_OUTPUT
          - name: Use that secret output (protected by a mask)
            shell: pwsh
            run: |
              Write-Output "the secret number is ${{ steps.sets-a-secret.outputs.secret-number }}"
    ```

### 예: 작업 또는 워크플로 간에 시크릿을 마스킹하고 전달하기

작업 또는 워크플로 간에 마스킹된 시크릿을 전달하려면 시크릿을 저장소에 저장한 다음 이후 작업 또는 워크플로에서 검색해야 합니다.

#### 설정

1. 워크플로 중에 생성할 시크릿을 저장할 시크릿 저장소를 설정합니다. 예를 들면 Vault입니다.
1. 해당 시크릿 저장소에 대한 읽기 및 쓰기용 키를 생성합니다. 키를 리포지토리 시크릿으로 저장합니다. 다음 예제 워크플로에서 시크릿 이름은 `SECRET_STORE_CREDENTIALS`입니다. 자세한 내용은 [GitHub Actions에서 시크릿 사용하기](../../how-tos/write-workflows/choose-what-workflows-do/use-secrets.md)를 참고하세요.

#### 워크플로

!!! note "Note"

    이 워크플로는 가상의 명령 `store-secret`과 `retrieve-secret`이 있는 가상의 시크릿 저장소 `secret-store`를 사용합니다. `some/secret-store@ 27b31702a0e7fc50959f5ad993c78deac1bdfc29`는 `secret-store` 애플리케이션을 설치하고 `credentials`를 사용해 `instance`에 연결하도록 구성하는 가상의 액션입니다.

=== "Bash"

    ```yaml
    on: push

    jobs:
      secret-generator:
        runs-on: ubuntu-latest
        outputs:
          handle: ${{ steps.generate-secret.outputs.handle }}
        steps:
        - uses: some/secret-store@27b31702a0e7fc50959f5ad993c78deac1bdfc29
          with:
            credentials: ${{ secrets.SECRET_STORE_CREDENTIALS }}
            instance: ${{ secrets.SECRET_STORE_INSTANCE }}
        - name: generate secret
          id: generate-secret
          shell: bash
          run: |
            GENERATED_SECRET=$((RANDOM))
            echo "::add-mask::$GENERATED_SECRET"
            SECRET_HANDLE=$(secret-store store-secret "$GENERATED_SECRET")
            echo "handle=$SECRET_HANDLE" >> "$GITHUB_OUTPUT"
      secret-consumer:
        runs-on: macos-latest
        needs: secret-generator
        steps:
        - uses: some/secret-store@27b31702a0e7fc50959f5ad993c78deac1bdfc29
          with:
            credentials: ${{ secrets.SECRET_STORE_CREDENTIALS }}
            instance: ${{ secrets.SECRET_STORE_INSTANCE }}
        - name: use secret
          shell: bash
          run: |
            SECRET_HANDLE="${{ needs.secret-generator.outputs.handle }}"
            RETRIEVED_SECRET=$(secret-store retrieve-secret "$SECRET_HANDLE")
            echo "::add-mask::$RETRIEVED_SECRET"
            echo "We retrieved our masked secret: $RETRIEVED_SECRET"
    ```

=== "PowerShell"

    ```yaml
    on: push

    jobs:
      secret-generator:
        runs-on: ubuntu-latest
        steps:
        - uses: some/secret-store@27b31702a0e7fc50959f5ad993c78deac1bdfc29
          with:
            credentials: ${{ secrets.SECRET_STORE_CREDENTIALS }}
            instance: ${{ secrets.SECRET_STORE_INSTANCE }}
        - name: generate secret
          shell: pwsh
          run: |
            Set-Variable -Name Generated_Secret -Value (Get-Random)
            Write-Output "::add-mask::$Generated_Secret"
            Set-Variable -Name Secret_Handle -Value (Store-Secret "$Generated_Secret")
            "handle=$Secret_Handle" >> $env:GITHUB_OUTPUT
      secret-consumer:
        runs-on: macos-latest
        needs: secret-generator
        steps:
        - uses: some/secret-store@27b31702a0e7fc50959f5ad993c78deac1bdfc29
          with:
            credentials: ${{ secrets.SECRET_STORE_CREDENTIALS }}
            instance: ${{ secrets.SECRET_STORE_INSTANCE }}
        - name: use secret
          shell: pwsh
          run: |
            Set-Variable -Name Secret_Handle -Value "${{ needs.secret-generator.outputs.handle }}"
            Set-Variable -Name Retrieved_Secret -Value (Retrieve-Secret "$Secret_Handle")
            echo "::add-mask::$Retrieved_Secret"
            echo "We retrieved our masked secret: $Retrieved_Secret"
    ```

## 워크플로 명령 중지 및 시작하기

모든 워크플로 명령의 처리를 중지합니다. 이 특수 명령을 사용하면 실수로 워크플로 명령을 실행하지 않고 무엇이든 로그에 남길 수 있습니다. 예를 들어 주석이 있는 스크립트 전체를 출력하기 위해 로깅을 중지할 수 있습니다.

```text
::stop-commands::{endtoken}
```

워크플로 명령의 처리를 중지하려면 고유한 토큰을 `stop-commands`에 전달하세요. 워크플로 명령의 처리를 다시 시작하려면 워크플로 명령을 중지할 때 사용한 것과 같은 토큰을 전달하세요.

!!! warning "Warning"

    사용하는 토큰이 무작위로 생성되고 실행마다 고유한지 확인하세요.

```text
::{endtoken}::
```

### 예: 워크플로 명령 중지 및 시작하기

=== "Bash"

    ```yaml
    jobs:
      workflow-command-job:
        runs-on: ubuntu-latest
        steps:
          - name: Disable workflow commands
            run: |
              echo '::warning:: This is a warning message, to demonstrate that commands are being processed.'
              stopMarker=$(uuidgen)
              echo "::stop-commands::$stopMarker"
              echo '::warning:: This will NOT be rendered as a warning, because stop-commands has been invoked.'
              echo "::$stopMarker::"
              echo '::warning:: This is a warning again, because stop-commands has been turned off.'
    ```

=== "PowerShell"

    ```yaml
    jobs:
      workflow-command-job:
        runs-on: windows-latest
        steps:
          - name: Disable workflow commands
            run: |
              Write-Output '::warning:: This is a warning message, to demonstrate that commands are being processed.'
              $stopMarker = New-Guid
              Write-Output "::stop-commands::$stopMarker"
              Write-Output '::warning:: This will NOT be rendered as a warning, because stop-commands has been invoked.'
              Write-Output "::$stopMarker::"
              Write-Output '::warning:: This is a warning again, because stop-commands has been turned off.'
    ```

## pre 및 post 액션에 값 보내기

`GITHUB_STATE`에 있는 파일에 써서 워크플로의 `pre:` 또는 `post:` 액션과 공유할 환경 변수를 만들 수 있습니다. 예를 들어 `pre:` 액션으로 파일을 만들고 파일 위치를 `main:` 액션에 전달한 다음 `post:` 액션을 사용해 파일을 삭제할 수 있습니다. 또는 `main:` 액션으로 파일을 만들고 파일 위치를 `post:` 액션에 전달한 다음 역시 `post:` 액션을 사용해 파일을 삭제할 수도 있습니다.

`pre:` 또는 `post:` 액션이 여러 개이면 `GITHUB_STATE`에 값을 쓴 액션에서만 저장된 값에 액세스할 수 있습니다. `post:` 액션에 대한 자세한 내용은 [메타데이터 구문 레퍼런스](metadata-syntax.md#runspost)를 참고하세요.

`GITHUB_STATE` 파일은 액션 내에서만 사용할 수 있습니다. 저장된 값은 `STATE_` 접두사가 붙은 환경 값으로 저장됩니다.

이 예에서는 JavaScript를 사용해 `GITHUB_STATE` 파일에 씁니다. 결과 환경 변수의 이름은 `STATE_processID`이고 값은 `12345`입니다.

```javascript
import * as fs from 'fs'
import * as os from 'os'

fs.appendFileSync(process.env.GITHUB_STATE, `processID=12345${os.EOL}`, {
  encoding: 'utf8'
})
```

그러면 `STATE_processID` 변수는 `main` 액션에서 실행되는 정리 스크립트에서만 사용할 수 있습니다. 이 예는 `main`에서 실행되며 JavaScript를 사용해 `STATE_processID` 환경 변수에 할당된 값을 표시합니다.

```javascript
console.log("The running PID from the main action is: " + process.env.STATE_processID);
```

## 환경 파일

워크플로가 실행되는 동안 러너는 특정 작업을 수행하는 데 사용할 수 있는 임시 파일을 생성합니다. 이러한 파일의 경로는 GitHub의 기본 환경 변수를 사용해 액세스하고 편집할 수 있습니다. [변수 레퍼런스](variables.md#default-environment-variables)를 참고하세요. 명령이 올바르게 처리되도록 하려면 이러한 파일에 쓸 때 UTF-8 인코딩을 사용해야 합니다. 줄바꿈으로 구분해 같은 파일에 여러 명령을 쓸 수 있습니다.
GitHub Action에서 환경 변수를 사용하려면 특정 GitHub Actions 명령을 사용해 `.env` 파일을 만들거나 수정합니다.

방법은 다음과 같습니다.

```yaml
name: Example Workflow for Environment Files

on: push

jobs:
  set_and_use_env_vars:
    runs-on: ubuntu-latest
    steps:
      - name: Set environment variable
        run: echo "MY_ENV_VAR=myValue" >> $GITHUB_ENV

      - name: Use environment variable
        run: |
          echo "The value of MY_ENV_VAR is $MY_ENV_VAR"

```

또 다른 예로 빌드 타임스탬프, 커밋 SHA, 아티팩트 이름 같은 메타데이터를 저장하는 데 사용할 수 있습니다.

```yaml
steps:
  - name: Store build timestamp
    run: echo "BUILD_TIME=$(date +'%T')" >> $GITHUB_ENV

  - name: Deploy using stored timestamp
    run: echo "Deploying at $BUILD_TIME"
```

=== "PowerShell"

    !!! note "Note"

        PowerShell 버전 5.1 이하(`shell: powershell`)는 기본적으로 UTF-8을 사용하지 않으므로 UTF-8 인코딩을 지정해야 합니다. 예를 들면 다음과 같습니다.

        ```yaml
        jobs:
          legacy-powershell-example:
            runs-on: windows-latest
            steps:
              - shell: powershell
                run: |
                  "mypath" | Out-File -FilePath $env:GITHUB_PATH -Encoding utf8 -Append
        ```

        PowerShell Core 버전 6 이상(`shell: pwsh`)은 기본적으로 UTF-8을 사용합니다. 예를 들면 다음과 같습니다.

        ```yaml
        jobs:
          powershell-core-example:
            runs-on: windows-latest
            steps:
              - shell: pwsh
                run: |
                  "mypath" >> $env:GITHUB_PATH
        ```

## 환경 변수 설정하기

!!! note "Note"

    문제를 방지하려면 사용하는 운영 체제와 셸의 동작에 관계없이 환경 변수가 대소문자를 구분하는 것으로 취급하는 것이 좋습니다.

=== "Bash"

    ```bash
    echo "{environment_variable_name}={value}" >> "$GITHUB_ENV"
    ```

=== "PowerShell"

    - PowerShell 버전 6 이상을 사용하는 경우:

        ```powershell
        "{environment_variable_name}={value}" >> $env:GITHUB_ENV
        ```

    - PowerShell 버전 5.1 이하를 사용하는 경우:

        ```powershell
        "{environment_variable_name}={value}" | Out-File -FilePath $env:GITHUB_ENV -Encoding utf8 -Append
        ```

환경 변수를 정의하거나 업데이트하고 이를 `GITHUB_ENV` 환경 파일에 쓰면 워크플로 작업의 이후 모든 단계에서 환경 변수를 사용할 수 있습니다. 환경 변수를 만들거나 업데이트하는 단계는 새 값에 액세스할 수 없지만, 작업의 이후 모든 단계는 액세스할 수 있습니다.

`GITHUB_*` 및 `RUNNER_*`라는 기본 환경 변수의 값은 덮어쓸 수 없습니다. 현재는 `CI` 변수의 값을 덮어쓸 수 있습니다. 그러나 이것이 항상 가능하다고 보장되지는 않습니다. 기본 환경 변수에 대한 자세한 내용은 [변수 레퍼런스](variables.md#default-environment-variables)를 참고하세요.

!!! note "Note"

    보안 제한으로 인해 `GITHUB_ENV`를 사용해 `NODE_OPTIONS` 환경 변수를 설정할 수 없습니다.

### `GITHUB_ENV`에 환경 변수를 쓰는 예

=== "Bash"

    ```yaml
    steps:
      - name: Set the value
        id: step_one
        run: |
          echo "action_state=yellow" >> "$GITHUB_ENV"
      - name: Use the value
        id: step_two
        run: |
          printf '%s\n' "$action_state" # This will output 'yellow'
    ```

=== "PowerShell"

    ```yaml
    steps:
      - name: Set the value
        id: step_one
        run: |
          "action_state=yellow" >> $env:GITHUB_ENV
      - name: Use the value
        id: step_two
        run: |
          Write-Output "$env:action_state" # This will output 'yellow'
    ```

### 여러 줄 문자열

여러 줄 문자열의 경우 다음 구문으로 구분 기호를 사용할 수 있습니다.

```text
{name}<<{delimiter}
{value}
{delimiter}
```

!!! warning "Warning"

    사용하는 구분 기호가 값 내에서 한 줄을 단독으로 차지하지 않는지 확인하세요. 값이 완전히 임의적이면 이 형식을 사용하지 않아야 합니다. 대신 값을 파일에 쓰세요.

#### 여러 줄 문자열의 예

이 예에서는 `EOF`를 구분 기호로 사용하고 `JSON_RESPONSE` 환경 변수를 `curl` 응답의 값으로 설정합니다.

=== "Bash"

    ```yaml
    steps:
      - name: Set the value in bash
        id: step_one
        run: |
          {
            echo 'JSON_RESPONSE<<EOF'
            curl https://example.com
            echo EOF
          } >> "$GITHUB_ENV"
    ```

=== "PowerShell"

    ```yaml
    steps:
      - name: Set the value in pwsh
        id: step_one
        run: |
          $EOF = (New-Guid).Guid
          "JSON_RESPONSE<<$EOF" >> $env:GITHUB_ENV
          (Invoke-WebRequest -Uri "https://example.com").Content >> $env:GITHUB_ENV
          "$EOF" >> $env:GITHUB_ENV
        shell: pwsh
    ```

## 출력 매개변수 설정하기

단계의 출력 매개변수를 설정합니다. 나중에 출력값을 검색하려면 단계에 `id`가 정의되어 있어야 합니다. [여러 줄 문자열](#multiline-strings) 섹션에서 여러 줄 환경 변수를 정의하는 데 사용한 것과 같은 방법으로 여러 줄 출력값을 설정할 수 있습니다.

=== "Bash"

    ```bash
    echo "{name}={value}" >> "$GITHUB_OUTPUT"
    ```

=== "PowerShell"

    ```powershell
    "{name}=value" >> $env:GITHUB_OUTPUT
    ```

### 출력 매개변수를 설정하는 예

=== "Bash"

    이 예에서는 `SELECTED_COLOR` 출력 매개변수를 설정하고 나중에 검색하는 방법을 보여 줍니다.

    ```yaml
          - name: Set color
            id: color-selector
            run: echo "SELECTED_COLOR=green" >> "$GITHUB_OUTPUT"
          - name: Get color
            env:
              SELECTED_COLOR: ${{ steps.color-selector.outputs.SELECTED_COLOR }}
            run: echo "The selected color is $SELECTED_COLOR"
    ```

=== "PowerShell"

    이 예에서는 `SELECTED_COLOR` 출력 매개변수를 설정하고 나중에 검색하는 방법을 보여 줍니다.

    ```yaml
          - name: Set color
            id: color-selector
            run: |
                "SELECTED_COLOR=green" >> $env:GITHUB_OUTPUT
          - name: Get color
            env:
              SELECTED_COLOR: ${{ steps.color-selector.outputs.SELECTED_COLOR }}
            run: Write-Output "The selected color is $env:SELECTED_COLOR"
    ```

## 작업 요약 추가하기

=== "Bash"

    ```bash
    echo "{markdown content}" >> $GITHUB_STEP_SUMMARY
    ```

=== "PowerShell"

    ```powershell
    "{markdown content}" >> $env:GITHUB_STEP_SUMMARY
    ```

각 작업에 사용자 지정 Markdown을 설정해 워크플로 실행의 요약 페이지에 표시할 수 있습니다. 작업 요약을 사용해 테스트 결과 요약 같은 고유한 콘텐츠를 표시하고 그룹화하면, 워크플로 실행의 결과를 보는 사람이 실패 같은 실행 관련 중요 정보를 보기 위해 로그로 이동할 필요가 없습니다.

작업 요약은 [GitHub Flavored Markdown](https://github.github.com/gfm/)을 지원하며, 단계에 대한 Markdown 콘텐츠를 `GITHUB_STEP_SUMMARY` 환경 파일에 추가할 수 있습니다. `GITHUB_STEP_SUMMARY`는 작업의 각 단계마다 고유합니다. `GITHUB_STEP_SUMMARY`가 참조하는 단계별 파일에 대한 자세한 내용은 [환경 파일](#environment-files)을 참고하세요.

작업이 완료되면 작업의 모든 단계에 대한 요약이 하나의 작업 요약으로 그룹화되어 워크플로 실행 요약 페이지에 표시됩니다. 여러 작업이 요약을 생성하면 작업 요약은 작업 완료 시간순으로 정렬됩니다.

### 작업 요약을 추가하는 예

=== "Bash"

    ```bash
    echo "### Hello world! :rocket:" >> $GITHUB_STEP_SUMMARY
    ```

=== "PowerShell"

    ```powershell
    "### Hello world! :rocket:" >> $env:GITHUB_STEP_SUMMARY
    ```

![워크플로 실행 요약 페이지의 스크린샷. "example summary" 아래에 "Hello world!"와 로켓 이모지가 있습니다.](../../../../github-actions/img/help/actions/actions-job-summary-simple-example.png.webp)

### 여러 줄 Markdown 콘텐츠

여러 줄 Markdown 콘텐츠의 경우 `>>`를 사용해 현재 단계의 콘텐츠를 계속 추가할 수 있습니다. 추가 작업마다 줄바꿈 문자가 자동으로 추가됩니다.

#### 여러 줄 Markdown 콘텐츠의 예

=== "Bash"

    ```yaml
    - name: Generate list using Markdown
      run: |
        echo "This is the lead in sentence for the list" >> $GITHUB_STEP_SUMMARY
        echo "" >> $GITHUB_STEP_SUMMARY # this is a blank line
        echo "- Lets add a bullet point" >> $GITHUB_STEP_SUMMARY
        echo "- Lets add a second bullet point" >> $GITHUB_STEP_SUMMARY
        echo "- How about a third one?" >> $GITHUB_STEP_SUMMARY
    ```

=== "PowerShell"

    ```yaml
    - name: Generate list using Markdown
      run: |
        "This is the lead in sentence for the list" >> $env:GITHUB_STEP_SUMMARY
        "" >> $env:GITHUB_STEP_SUMMARY # this is a blank line
        "- Lets add a bullet point" >> $env:GITHUB_STEP_SUMMARY
        "- Lets add a second bullet point" >> $env:GITHUB_STEP_SUMMARY
        "- How about a third one?" >> $env:GITHUB_STEP_SUMMARY
    ```

### 작업 요약 덮어쓰기

현재 단계의 모든 콘텐츠를 지우려면 Bash에서는 `>`를 사용해 이전에 추가한 콘텐츠를 덮어쓰고, PowerShell에서는 `-Append`를 제거하면 됩니다.

#### 작업 요약을 덮어쓰는 예

=== "Bash"

    ```yaml
    - name: Overwrite Markdown
      run: |
        echo "Adding some Markdown content" >> $GITHUB_STEP_SUMMARY
        echo "There was an error, we need to clear the previous Markdown with some new content." > $GITHUB_STEP_SUMMARY
    ```

=== "PowerShell"

    ```yaml
    - name: Overwrite Markdown
      run: |
        "Adding some Markdown content" >> $env:GITHUB_STEP_SUMMARY
        "There was an error, we need to clear the previous Markdown with some new content." >> $env:GITHUB_STEP_SUMMARY
    ```

### 작업 요약 제거하기

현재 단계의 요약을 완전히 제거하려면 `GITHUB_STEP_SUMMARY`가 참조하는 파일을 삭제하면 됩니다.

#### 작업 요약을 제거하는 예

=== "Bash"

    ```yaml
    - name: Delete all summary content
      run: |
        echo "Adding Markdown content that we want to remove before the step ends" >> $GITHUB_STEP_SUMMARY
        rm $GITHUB_STEP_SUMMARY
    ```

=== "PowerShell"

    ```yaml
    - name: Delete all summary content
      run: |
        "Adding Markdown content that we want to remove before the step ends" >> $env:GITHUB_STEP_SUMMARY
        Remove-Item $env:GITHUB_STEP_SUMMARY
    ```

단계가 완료되면 작업 요약이 업로드되며 이후 단계는 이전에 업로드된 Markdown 콘텐츠를 수정할 수 없습니다. 요약은 실수로 추가되었을 수 있는 시크릿을 자동으로 마스킹합니다. 작업 요약에 삭제해야 하는 민감한 정보가 포함되어 있으면 전체 워크플로 실행을 삭제해 모든 작업 요약을 제거할 수 있습니다. 자세한 내용은 [워크플로 실행 삭제하기](../../how-tos/manage-workflow-runs/delete-a-workflow-run.md)를 참고하세요.

### 단계 격리 및 제한

작업 요약은 단계 간에 격리되며 각 단계는 최대 크기가 1MiB로 제한됩니다. 단일 단계의 잠재적으로 형식이 잘못된 Markdown이 이후 단계의 Markdown 렌더링을 손상시키지 않도록 단계 간 격리가 적용됩니다. 한 단계에 1MiB를 초과하는 콘텐츠가 추가되면 해당 단계의 업로드가 실패하고 오류 어노테이션이 만들어집니다. 작업 요약의 업로드 실패는 단계나 작업의 전체 상태에 영향을 주지 않습니다. 작업당 단계의 작업 요약은 최대 20개까지 표시됩니다.

## 시스템 경로 추가하기

시스템 `PATH` 변수 앞에 디렉터리를 추가하고, 현재 작업의 이후 모든 액션에서 자동으로 사용할 수 있게 합니다. 현재 실행 중인 액션은 업데이트된 경로 변수에 액세스할 수 없습니다. 작업에 현재 정의된 경로를 보려면 단계나 액션에서 `echo "$PATH"`를 사용하면 됩니다.

### 시스템 경로를 추가하는 예

=== "Bash"

    이 예에서는 사용자 `$HOME/.local/bin` 디렉터리를 `PATH`에 추가하는 방법을 보여 줍니다.

    ```bash
    echo "$HOME/.local/bin" >> "$GITHUB_PATH"
    ```

=== "PowerShell"

    이 예에서는 사용자 `$env:HOMEPATH/.local/bin` 디렉터리를 `PATH`에 추가하는 방법을 보여 줍니다.

    ```powershell
    "$env:HOMEPATH/.local/bin" | Out-File -FilePath "$env:GITHUB_PATH" -Append
    ```

## 워크플로 아티팩트 선언하기

`GITHUB_ARTIFACTS` 환경 파일에 한 줄에 하나씩 선언을 써서 파일이나 OCI 참조를 워크플로 아티팩트로 선언합니다. 각 단계는 단계별로 새로 만들어진 파일에 쓰며, 경로는 해당 단계에 고유합니다.

선언된 아티팩트에 대한 메타데이터는 작업의 모든 단계에서 수집되어 `GITHUB_ARTIFACTS_LIST` 파일을 통해 노출됩니다.

각 줄은 다음 형식 중 하나여야 합니다. 빈 줄과 `#`으로 시작하는 줄은 무시됩니다.

- **파일 경로**: 파일의 상대 경로 또는 절대 경로이며, 선택적으로 앞에 `file://`을 붙일 수 있습니다. 상대 경로는 `GITHUB_WORKSPACE`를 기준으로 확인됩니다. 경로는 기존 일반 파일(디렉터리가 아님)을 가리켜야 합니다. 러너는 파일의 기본 이름과 SHA-256 다이제스트를 기록합니다.
- **OCI 참조**: `REFERENCE@ALGORITHM:HEX` 형식의 참조이며, 선택적으로 앞에 `oci://`를 붙일 수 있습니다. `REFERENCE`는 이미지 이름(선택적 태그 포함)이고, `ALGORITHM`은 `sha256`, `sha384`, `sha512` 중 하나여야 합니다. `HEX`는 알고리즘에 대한 소문자 전체 다이제스트여야 합니다. `sha256`은 16진수 64자, `sha384`는 96자, `sha512`는 128자입니다.

제한은 다음과 같습니다.

- 단계별 명령 파일은 1MiB로 제한됩니다.
- 작업은 모든 단계에 걸쳐 최대 500개의 워크플로 아티팩트를 누적할 수 있습니다.
- 이름과 다이제스트가 동일한 같은 아티팩트가 두 번 이상 선언되면 중복이 제거됩니다. 충돌하는 선언(이름은 같고 다이제스트는 다름)은 오류를 발생시킵니다.

=== "Bash"

    ```bash
    echo "dist/my-binary" >> "$GITHUB_ARTIFACTS"
    ```

    OCI 참조를 선언하려면 다음과 같이 합니다.

    ```bash
    echo "oci://ghcr.io/octocat/myapp:1.0.0@sha256:914b38d45a65e4263a179d9c2b09cc04dcbcaa8257fa85100cf42f9a3b408cfb" >> "$GITHUB_ARTIFACTS"
    ```

=== "PowerShell"

    ```powershell
    "dist/my-binary" >> $env:GITHUB_ARTIFACTS
    ```

    OCI 참조를 선언하려면 다음과 같이 합니다.

    ```powershell
    "oci://ghcr.io/octocat/myapp:1.0.0@sha256:914b38d45a65e4263a179d9c2b09cc04dcbcaa8257fa85100cf42f9a3b408cfb" >> $env:GITHUB_ARTIFACTS
    ```

## 워크플로 아티팩트 읽기

현재 작업의 이전 단계에서 선언한 워크플로 아티팩트의 집계된 메타데이터를 `GITHUB_ARTIFACTS_LIST` 환경 파일에서 읽습니다. 이 파일은 읽기 전용이며 각 단계가 완료된 후 러너가 업데이트합니다. 다음 구조의 UTF-8로 인코딩된 JSON 개체가 포함됩니다.

```json
{
  "version": 1,
  "subjects": [
    {
      "name": "my-binary",
      "digest": "sha256:abc123...",
      "kind": "file"
    },
    {
      "name": "ghcr.io/octocat/myapp:1.0.0",
      "digest": "sha256:a1b2c3d4...",
      "kind": "oci"
    }
  ]
}
```

`subjects` 배열의 각 항목에는 다음이 포함됩니다.

- `name`: 파일의 기본 이름 또는 OCI 참조 이름(다이제스트 제외)입니다.
- `digest`: 아티팩트의 `algorithm:hex` 다이제스트입니다.
- `kind`: `file` 또는 `oci`입니다.

아티팩트는 `name`의 알파벳순으로 정렬됩니다.

=== "Bash"

    ```bash
    cat "$GITHUB_ARTIFACTS_LIST"
    ```

=== "PowerShell"

    ```powershell
    Get-Content $env:GITHUB_ARTIFACTS_LIST
    ```
