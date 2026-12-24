<!-- 원문: https://docs.github.com/en/actions/reference/workflows-and-actions/metadata-syntax | GitHub Actions  | 라이선스: CC BY 4.0 | 번역 상태: 완료 -->

# 메타데이터 구문 레퍼런스

리포지토리에서 작업을 수행하는 액션을 만들 수 있습니다. 사용자 지정 액션을 만드는 경우 YAML 구문을 사용하는 메타데이터 파일이 필요합니다.

!!! note "Note"

    Docker 컨테이너 액션, JavaScript 액션, 복합 액션을 만들 수 있습니다. 액션에는 액션의 입력, 출력, 실행 구성을 정의하는 메타데이터 파일이 필요합니다. 액션 메타데이터 파일은 YAML 구문을 사용하며, 파일 이름은 `action.yml` 또는 `action.yaml`이어야 합니다. 권장 형식은 `action.yml`입니다.

## `name`

**필수** 액션의 이름입니다. GitHub는 각 작업의 액션을 시각적으로 식별할 수 있도록 **Actions** 탭에 `name`을 표시합니다.

## `author`

**선택** 액션 작성자의 이름입니다.

## `description`

**필수** 액션에 대한 간단한 설명입니다.

## `inputs`

**선택** 입력 매개변수를 사용하면 액션이 런타임에 사용할 것으로 예상하는 데이터를 지정할 수 있습니다. GitHub는 입력 매개변수를 환경 변수로 저장합니다. 소문자 입력 ID를 사용하는 것이 좋습니다.

### 예: 입력 지정하기

이 예에서는 `num-octocats`와 `octocat-eye-color`라는 두 개의 입력을 구성합니다. `num-octocats` 입력은 필수가 아니며 기본값은 `1`입니다. `octocat-eye-color`는 필수이며 기본값이 없습니다.

!!! note "Note"

    `required: true`를 사용하는 액션은 입력이 지정되지 않아도 자동으로 오류를 반환하지 않습니다.

이 액션을 사용하는 워크플로 파일은 `with` 키워드를 사용해 `octocat-eye-color`의 입력값을 설정할 수 있습니다. `with` 구문에 대한 자세한 내용은 [GitHub Actions 워크플로 구문](workflow-syntax.md#jobsjob_idstepswith)을 참고하세요.

```yaml
inputs:
  num-octocats:
    description: 'Number of Octocats'
    required: false
    default: '1'
  octocat-eye-color:
    description: 'Eye color of the Octocats'
    required: true
```

입력을 지정하면 GitHub는 입력에 대해 이름이 `INPUT_<VARIABLE_NAME>`인 환경 변수를 만듭니다. 만들어진 환경 변수는 입력 이름을 대문자로 변환하고 공백을 `_` 문자로 바꿉니다.

액션이 [복합](../../tutorials/create-actions/create-a-composite-action.md)으로 작성된 경우 `INPUT_<VARIABLE_NAME>`을 자동으로 가져오지 않습니다. 복합 액션에서는 [`inputs` 컨텍스트](contexts.md#inputs-context)를 사용해 액션 입력에 액세스할 수 있습니다.

Docker 컨테이너 액션에서 환경 변수에 액세스하려면 액션 메타데이터 파일에서 `args` 키워드를 사용해 입력을 전달해야 합니다. Docker 컨테이너 액션의 액션 메타데이터 파일에 대한 자세한 내용은 [Docker 컨테이너 액션 만들기](../../tutorials/use-containerized-services/create-a-docker-container-action.md#creating-an-action-metadata-file)를 참고하세요.

예를 들어 워크플로에서 `num-octocats`와 `octocat-eye-color` 입력을 정의한 경우, 액션 코드는 `INPUT_NUM-OCTOCATS`와 `INPUT_OCTOCAT-EYE-COLOR` 환경 변수를 사용해 입력값을 읽을 수 있습니다.

### `inputs.<input_id>`

**필수** 입력과 연결할 `string` 식별자입니다. `<input_id>`의 값은 입력 메타데이터의 맵입니다. `<input_id>`는 `inputs` 개체 내에서 고유한 식별자여야 합니다. `<input_id>`는 문자나 `_`로 시작하고 영숫자 문자, `-` 또는 `_`만 포함해야 합니다.

### `inputs.<input_id>.description`

**필수** 입력 매개변수에 대한 `string` 설명입니다.

### `inputs.<input_id>.required`

**선택** 액션에 입력 매개변수가 필요한지 나타내는 `boolean`입니다. 매개변수가 필수이면 `true`로 설정하세요.

### `inputs.<input_id>.default`

**선택** 기본값을 나타내는 `string`입니다. 기본값은 워크플로 파일에 입력 매개변수가 지정되지 않았을 때 사용됩니다.

### `inputs.<input_id>.deprecationMessage`

**선택** 입력 매개변수를 사용하면 이 `string`이 경고 메시지로 로그에 남습니다. 이 경고를 사용해 사용자에게 입력이 종료될 예정임을 알리고 대안을 언급할 수 있습니다.

## Docker 컨테이너 및 JavaScript 액션의 `outputs`

**선택** 출력 매개변수를 사용하면 액션이 설정하는 데이터를 선언할 수 있습니다. 워크플로에서 나중에 실행되는 액션은 이전에 실행된 액션에서 설정한 출력 데이터를 사용할 수 있습니다. 예를 들어 두 입력의 덧셈(x + y = z)을 수행하는 액션이 있으면, 다른 액션이 입력으로 사용할 수 있도록 액션이 합계(z)를 출력할 수 있습니다.

출력은 작업당 최대 1MB일 수 있습니다. 워크플로 실행의 모든 출력의 합계는 최대 50MB일 수 있습니다. 크기는 UTF-16 인코딩을 기준으로 근사됩니다.

액션 메타데이터 파일에 출력을 선언하지 않더라도 워크플로에서 출력을 설정하고 사용할 수 있습니다. 액션에서 출력을 설정하는 방법에 대한 자세한 내용은 [GitHub Actions 워크플로 명령](workflow-commands.md#setting-an-output-parameter)을 참고하세요.

### 예: Docker 컨테이너 및 JavaScript 액션의 출력 선언하기

```yaml
outputs:
  sum: # id of the output
    description: 'The sum of the inputs'
```

### `outputs.<output_id>`

**필수** 출력과 연결할 `string` 식별자입니다. `<output_id>`의 값은 출력 메타데이터의 맵입니다. `<output_id>`는 `outputs` 개체 내에서 고유한 식별자여야 합니다. `<output_id>`는 문자나 `_`로 시작하고 영숫자 문자, `-` 또는 `_`만 포함해야 합니다.

### `outputs.<output_id>.description`

**필수** 출력 매개변수에 대한 `string` 설명입니다.

## 복합 액션의 `outputs`

**선택** `outputs`는 `outputs.<output_id>` 및 `outputs.<output_id>.description`과 같은 매개변수를 사용하지만([Docker 컨테이너 및 JavaScript 액션의 `outputs`](#outputs-for-docker-container-and-javascript-actions) 참고) `value` 토큰도 포함합니다.

출력은 작업당 최대 1MB일 수 있습니다. 워크플로 실행의 모든 출력의 합계는 최대 50MB일 수 있습니다. 크기는 UTF-16 인코딩을 기준으로 근사됩니다.

### 예: 복합 액션의 출력 선언하기

```yaml
outputs:
  random-number:
    description: "Random number"
    value: ${{ steps.random-number-generator.outputs.random-id }}
runs:
  using: "composite"
  steps:
    - id: random-number-generator
      run: echo "random-id=$(echo $RANDOM)" >> $GITHUB_OUTPUT
      shell: bash
```

### `outputs.<output_id>.value`

**필수** 출력 매개변수가 매핑될 값입니다. 이 값을 `string`이나 컨텍스트가 있는 표현식으로 설정할 수 있습니다. 예를 들어 `steps` 컨텍스트를 사용해 출력의 `value`를 단계의 출력값으로 설정할 수 있습니다.

컨텍스트 구문을 사용하는 방법에 대한 자세한 내용은 [컨텍스트 레퍼런스](contexts.md)를 참고하세요.

## `runs`

**필수** JavaScript 액션, 복합 액션, Docker 컨테이너 액션 중 무엇인지와 액션이 실행되는 방식을 지정합니다.

## JavaScript 액션의 `runs`

**필수** 액션 코드의 경로와 코드를 실행하는 데 사용되는 런타임을 구성합니다.

### 예: Node.js v24 사용하기

```yaml
runs:
  using: 'node24'
  main: 'main.js'
```

### JavaScript 액션의 `runs.using`

**필수** [`main`](#runsmain)에 지정된 코드를 실행하는 데 사용되는 런타임입니다.

- Node.js v24에는 `node24`를 사용하세요.

### `runs.main`

**필수** 액션 코드가 포함된 파일입니다. [`using`](#runsusing-for-javascript-actions)에 지정된 런타임이 이 파일을 실행합니다.

### `runs.pre`

**선택** `main:` 액션이 시작되기 전, 작업이 시작될 때 스크립트를 실행할 수 있습니다. 예를 들어 `pre:`를 사용해 필수 설정 스크립트를 실행할 수 있습니다. [`using`](#runsusing-for-javascript-actions) 구문으로 지정된 런타임이 이 파일을 실행합니다. `pre:` 액션은 기본적으로 항상 실행되지만 [`runs.pre-if`](#runspre-if)를 사용해 이를 재정의할 수 있습니다.

!!! note "Note"

    로컬 액션에서는 `runs.pre`가 지원되지 않습니다.

이 예에서 `pre:` 액션은 `setup.js`라는 스크립트를 실행합니다.

```yaml
runs:
  using: 'node24'
  pre: 'setup.js'
  main: 'index.js'
  post: 'cleanup.js'
```

### `runs.pre-if`

**선택** `pre:` 액션 실행의 조건을 정의할 수 있습니다. `pre:` 액션은 `pre-if`의 조건이 충족된 경우에만 실행됩니다. 설정하지 않으면 `pre-if`의 기본값은 `always()`입니다. `pre-if`에서 상태 검사 함수는 액션 자체의 상태가 아니라 작업의 상태에 대해 평가됩니다.

아직 실행된 단계가 없으므로 `step` 컨텍스트를 사용할 수 없습니다.

이 예에서 `cleanup.js`는 Linux 기반 러너에서만 실행됩니다.

```yaml
  pre: 'cleanup.js'
  pre-if: runner.os == 'linux'
```

### `runs.post`

**선택** `main:` 액션이 완료된 후 작업이 끝날 때 스크립트를 실행할 수 있습니다. 예를 들어 `post:`를 사용해 특정 프로세스를 종료하거나 필요하지 않은 파일을 제거할 수 있습니다. [`using`](#runsusing-for-javascript-actions) 구문으로 지정된 런타임이 이 파일을 실행합니다.

이 예에서 `post:` 액션은 `cleanup.js`라는 스크립트를 실행합니다.

```yaml
runs:
  using: 'node24'
  main: 'index.js'
  post: 'cleanup.js'
```

`post:` 액션은 기본적으로 항상 실행되지만 `post-if`를 사용해 이를 재정의할 수 있습니다.

### `runs.post-if`

**선택** `post:` 액션 실행의 조건을 정의할 수 있습니다. `post:` 액션은 `post-if`의 조건이 충족된 경우에만 실행됩니다. 설정하지 않으면 `post-if`의 기본값은 `always()`입니다. `post-if`에서 상태 검사 함수는 액션 자체의 상태가 아니라 작업의 상태에 대해 평가됩니다.

예를 들어 이 `cleanup.js`는 Linux 기반 러너에서만 실행됩니다.

```yaml
  post: 'cleanup.js'
  post-if: runner.os == 'linux'
```

## 복합 액션의 `runs`

**필수** 복합 액션의 경로를 구성합니다.

### 복합 액션의 `runs.using`

**필수** 이 값은 `'composite'`로 설정해야 합니다.

### `runs.steps`

**필수** 이 액션에서 실행할 단계입니다. `run` 단계 또는 `uses` 단계일 수 있습니다.

#### `runs.steps[*].run`

**선택** 실행할 명령입니다. 인라인이거나 액션 리포지토리의 스크립트일 수 있습니다.

```yaml
runs:
  using: "composite"
  steps:
    - run: ${{ github.action_path }}/test/script.sh
      shell: bash
```

또는 `$GITHUB_ACTION_PATH`를 사용할 수 있습니다.

```yaml
runs:
  using: "composite"
  steps:
    - run: $GITHUB_ACTION_PATH/script.sh
      shell: bash
```

자세한 내용은 [컨텍스트 레퍼런스](contexts.md#github-context)를 참고하세요.

#### `runs.steps[*].shell`

**선택** 명령을 실행할 셸입니다. [GitHub Actions 워크플로 구문](workflow-syntax.md#jobsjob_idstepsshell)에 나열된 모든 셸을 사용할 수 있습니다. `run`이 설정된 경우 필수입니다.

#### `runs.steps[*].if`

**선택** `if` 조건문을 사용하면 조건이 충족되지 않는 한 단계가 실행되지 않게 할 수 있습니다. 지원되는 모든 컨텍스트와 표현식을 사용해 조건문을 만들 수 있습니다.

`if` 조건문에서 표현식을 사용할 때는 GitHub Actions가 `if` 조건문을 자동으로 표현식으로 평가하므로 선택적으로 `${{ }}` 표현식 구문을 생략할 수 있습니다. 하지만 이 예외가 모든 곳에 적용되는 것은 아닙니다.

`!`는 YAML 형식에서 예약된 표기이므로 표현식이 `!`로 시작하면 항상 `${{ }}` 표현식 구문을 사용하거나 `''`, `""` 또는 `()`로 이스케이프해야 합니다. 예를 들면 다음과 같습니다.

```yaml
if: ${{ ! startsWith(github.ref, 'refs/tags/') }}
```

자세한 내용은 [워크플로와 액션에서 표현식 평가하기](expressions.md)를 참고하세요.

**예: 컨텍스트 사용하기**

이 단계는 이벤트 유형이 `pull_request`이고 이벤트 동작이 `unassigned`일 때만 실행됩니다.

```yaml
steps:
  - run: echo This event is a pull request that had an assignee removed.
    if: ${{ github.event_name == 'pull_request' && github.event.action == 'unassigned' }}
```

**예: 상태 검사 함수 사용하기**

`my backup step`은 복합 액션의 이전 단계가 실패한 경우에만 실행됩니다. 자세한 내용은 [워크플로와 액션에서 표현식 평가하기](expressions.md#status-check-functions)를 참고하세요.

```yaml
steps:
  - name: My first step
    uses: octo-org/action-name@main
  - name: My backup step
    if: ${{ failure() }}
    uses: actions/heroku@1.0.0
```

#### `runs.steps[*].name`

**선택** 복합 단계의 이름입니다.

#### `runs.steps[*].id`

**선택** 단계의 고유 식별자입니다. `id`를 사용해 컨텍스트에서 단계를 참조할 수 있습니다. 자세한 내용은 [컨텍스트 레퍼런스](contexts.md)를 참고하세요.

#### `runs.steps[*].env`

**선택** 해당 단계에만 적용되는 환경 변수의 `map`을 설정합니다. 워크플로에 저장된 환경 변수를 수정하려면 복합 단계에서 `echo "{name}={value}" >> $GITHUB_ENV`를 사용하세요.

#### `runs.steps[*].working-directory`

**선택** 명령이 실행되는 작업 디렉터리를 지정합니다.

#### `runs.steps[*].uses`

**선택** 작업에서 단계의 일부로 실행할 액션을 선택합니다. 액션은 재사용 가능한 코드 단위입니다. 워크플로와 같은 리포지토리, 공개 리포지토리 또는 [게시된 Docker 컨테이너 이미지](https://hub.docker.com/)에 정의된 액션을 사용할 수 있습니다.

Git 참조, SHA 또는 Docker 태그 번호를 지정해 사용 중인 액션의 버전을 포함할 것을 강력히 권장합니다. 버전을 지정하지 않으면 액션 소유자가 업데이트를 게시할 때 워크플로가 중단되거나 예기치 않은 동작이 발생할 수 있습니다.

- 릴리스된 액션 버전의 커밋 SHA를 사용하는 것이 안정성과 보안 측면에서 가장 안전합니다.
- 특정 주 액션 버전을 사용하면 호환성을 유지하면서 중요한 수정 사항과 보안 패치를 받을 수 있습니다. 또한 워크플로가 계속 작동하도록 보장합니다.
- 액션의 기본 브랜치를 사용하면 편리할 수 있지만, 누군가 호환성이 손상되는 변경이 있는 새 주 버전을 릴리스하면 워크플로가 중단될 수 있습니다.

일부 액션에는 [`with`](workflow-syntax.md#jobsjob_idstepswith) 키워드를 사용해 설정해야 하는 입력이 필요합니다. 액션의 README 파일을 검토해 필요한 입력을 확인하세요.

```yaml
runs:
  using: "composite"
  steps:
    # Reference a specific commit
    - uses: actions/checkout@8f4b7f84864484a7bf31766abe9204da3cbe65b3
    # Reference the major version of a release
    - uses: actions/checkout@v6
    # Reference a specific version
    - uses: actions/checkout@v6.2.0
    # Reference a branch
    - uses: actions/checkout@main
    # References a subdirectory in a public GitHub repository at a specific branch, ref, or SHA
    - uses: actions/aws/ec2@main
    # References an action in the same repository at the running commit
    - uses: $/.github/actions/my-action
    # References a local action
    - uses: ./.github/actions/my-action
    # References a docker public registry action
    - uses: docker://gcr.io/cloud-builders/gradle
    # Reference a docker image published on docker hub
    - uses: docker://alpine:3.8
```

복합 액션과 같은 리포지토리에 저장된 액션을 참조하려면 위의 `$/.github/actions/my-action` 예에 나온 것처럼 `$/` 자체 리포지토리 참조를 사용하세요. 이는 실행 중인 커밋의 해당 리포지토리로 확인되므로 리포지토리를 먼저 체크아웃할 필요가 없으며, `@{ref}` 접미사를 포함하지 않아야 합니다. `$/` 구문은 GitHub Enterprise Server에서 사용할 수 없습니다.

`$/`, `{owner}/{repo}@{ref}`, `./`의 비교는 [GitHub Actions 워크플로 구문](workflow-syntax.md#example-using-an-action-in-the-same-repository-as-the-workflow-at-the-running-commit-recommended)을 참고하세요.

#### `runs.steps[*].with`

**선택** 액션에서 정의한 입력 매개변수의 `map`입니다. 각 입력 매개변수는 키/값 쌍입니다. 자세한 내용은 [예: 입력 지정하기](#example-specifying-inputs)를 참고하세요.

```yaml
runs:
  using: "composite"
  steps:
    - name: My first step
      uses: actions/hello_world@main
      with:
        first_name: Mona
        middle_name: The
        last_name: Octocat
```

#### `runs.steps[*].continue-on-error`

**선택** 단계가 실패할 때 액션이 실패하지 않게 합니다. 이 단계가 실패해도 액션이 통과하게 하려면 `true`로 설정하세요.

## Docker 컨테이너 액션의 `runs`

**필수** Docker 컨테이너 액션에 사용되는 이미지를 구성합니다.

### 예: 리포지토리의 Dockerfile 사용하기

```yaml
runs:
  using: 'docker'
  image: 'Dockerfile'
```

### 예: 공개 Docker 레지스트리 컨테이너 사용하기

```yaml
runs:
  using: 'docker'
  image: 'docker://debian:stretch-slim'
```

### Docker 컨테이너 액션의 `runs.using`

**필수** 이 값은 `'docker'`로 설정해야 합니다.

### `runs.pre-entrypoint`

**선택** `entrypoint` 액션이 시작되기 전에 스크립트를 실행할 수 있습니다. 예를 들어 `pre-entrypoint:`를 사용해 필수 설정 스크립트를 실행할 수 있습니다. GitHub Actions는 `docker run`을 사용해 이 액션을 시작하고, 같은 기본 이미지를 사용하는 새 컨테이너 안에서 스크립트를 실행합니다. 즉, 런타임 상태가 기본 `entrypoint` 컨테이너와 다르며, 필요한 상태는 작업 영역, `HOME` 또는 `STATE_` 변수로 액세스해야 합니다. `pre-entrypoint:` 액션은 기본적으로 항상 실행되지만 [`runs.pre-if`](#runspre-if-for-docker-container-actions)를 사용해 이를 재정의할 수 있습니다.

[`using`](#runsusing-for-docker-container-actions) 구문으로 지정된 런타임이 이 파일을 실행합니다.

이 예에서 `pre-entrypoint:` 액션은 `setup.sh`라는 스크립트를 실행합니다.

```yaml
runs:
  using: 'docker'
  image: 'Dockerfile'
  args:
    - 'bzz'
  pre-entrypoint: 'setup.sh'
  entrypoint: 'main.sh'
```

### Docker 컨테이너 액션의 `runs.pre-if`

**선택** `pre-entrypoint:` 액션 실행의 조건을 정의할 수 있습니다. `pre-entrypoint:` 액션은 `pre-if`의 조건이 충족된 경우에만 실행됩니다. 설정하지 않으면 `pre-if`의 기본값은 `always()`입니다.

이 예에서 `pre-entrypoint:` 액션은 Linux 기반 러너에서만 실행됩니다.

```yaml
runs:
  using: 'docker'
  image: 'Dockerfile'
  pre-entrypoint: 'setup.sh'
  pre-if: runner.os == 'linux'
  entrypoint: 'main.sh'
```

### `runs.image`

**필수** 액션을 실행할 컨테이너로 사용할 Docker 이미지입니다. 값은 Docker 기본 이미지 이름, 리포지토리의 로컬 `Dockerfile`, Docker Hub 또는 다른 레지스트리의 공개 이미지일 수 있습니다. 리포지토리의 로컬 `Dockerfile`을 참조하려면 파일 이름이 `Dockerfile`이어야 하고 액션 메타데이터 파일을 기준으로 하는 상대 경로를 사용해야 합니다. `docker` 애플리케이션이 이 파일을 실행합니다.

### `runs.env`

**선택** 컨테이너 환경에 설정할 환경 변수의 키/값 맵을 지정합니다.

### `runs.entrypoint`

**선택** `Dockerfile`의 Docker `ENTRYPOINT`를 재정의하거나, 아직 지정되지 않은 경우 이를 설정합니다. `Dockerfile`에 `ENTRYPOINT`가 지정되어 있지 않거나 `ENTRYPOINT` 명령을 재정의하려는 경우 `entrypoint`를 사용하세요. `entrypoint`를 생략하면 Docker `ENTRYPOINT` 명령에 지정한 명령이 실행됩니다. Docker `ENTRYPOINT` 명령에는 *shell* 형식과 *exec* 형식이 있습니다. Docker `ENTRYPOINT` 문서에서는 `ENTRYPOINT` 명령의 *exec* 형식을 사용할 것을 권장합니다.

`entrypoint`가 실행되는 방식에 대한 자세한 내용은 [GitHub Actions의 Dockerfile 지원](dockerfile-support.md#entrypoint)을 참고하세요.

### `runs.post-entrypoint`

**선택** `runs.entrypoint` 액션이 완료된 후 정리 스크립트를 실행할 수 있습니다. GitHub Actions는 `docker run`을 사용해 이 액션을 시작합니다. GitHub Actions는 같은 기본 이미지를 사용하는 새 컨테이너 안에서 스크립트를 실행하므로 런타임 상태가 기본 `entrypoint` 컨테이너와 다릅니다. 필요한 상태는 작업 영역, `HOME` 또는 `STATE_` 변수로 액세스할 수 있습니다. `post-entrypoint:` 액션은 기본적으로 항상 실행되지만 [`runs.post-if`](#runspost-if)를 사용해 이를 재정의할 수 있습니다.

```yaml
runs:
  using: 'docker'
  image: 'Dockerfile'
  args:
    - 'bzz'
  entrypoint: 'main.sh'
  post-entrypoint: 'cleanup.sh'
```

### `runs.args`

**선택** Docker 컨테이너의 입력을 정의하는 문자열 배열입니다. 입력에는 하드코딩된 문자열이 포함될 수 있습니다. GitHub는 컨테이너가 시작될 때 `args`를 컨테이너의 `ENTRYPOINT`에 전달합니다.

`args`는 `Dockerfile`의 `CMD` 명령 대신 사용됩니다. `Dockerfile`에서 `CMD`를 사용하는 경우 다음 지침을 선호하는 순서대로 사용하세요.

1. 필수 인수를 액션의 README에 문서화하고 `CMD` 명령에서 생략하세요.
1. `args`를 지정하지 않고도 액션을 사용할 수 있게 하는 기본값을 사용하세요.
1. 액션이 `--help` 플래그나 이와 비슷한 것을 노출하는 경우 이를 사용해 액션이 스스로 문서화되게 하세요.

액션에 환경 변수를 전달해야 하는 경우 액션이 변수 대체를 수행하도록 명령 셸을 실행하는지 확인하세요. 예를 들어 `entrypoint` 어트리뷰트가 `"sh -c"`로 설정되어 있으면 `args`가 명령 셸에서 실행됩니다. 또는 `Dockerfile`이 `ENTRYPOINT`를 사용해 같은 명령(`"sh -c"`)을 실행하면 `args`가 명령 셸에서 실행됩니다.

GitHub Actions에서 `CMD` 명령을 사용하는 방법에 대한 자세한 내용은 [GitHub Actions의 Dockerfile 지원](dockerfile-support.md#cmd)을 참고하세요.

#### 예: Docker 컨테이너의 인수 정의하기

```yaml
runs:
  using: 'docker'
  image: 'Dockerfile'
  args:
    - ${{ inputs.greeting }}
    - 'foo'
    - 'bar'
```

## `branding`

**선택** 색상과 [Feather](https://feathericons.com/) 아이콘을 사용해 액션을 개인화하고 구별하는 배지를 만들 수 있습니다. 배지는 [GitHub Marketplace](https://github.com/marketplace?type=actions)에서 액션 이름 옆에 표시됩니다.

### 예: 액션의 브랜딩 구성하기

```yaml
branding:
  icon: 'award'
  color: 'green'
```

### `branding.color`

배지의 배경색입니다. `white`, `black`, `yellow`, `blue`, `green`, `orange`, `red`, `purple`, `gray-dark` 중 하나일 수 있습니다.

### `branding.icon`

사용할 v4.28.0 [Feather](https://feathericons.com/) 아이콘의 이름입니다.

#### 생략된 아이콘

브랜드 아이콘과 다음의 모든 아이콘은 생략됩니다.

<ul style="-webkit-column-count: 4; -moz-column-count: 4; column-count: 4;">
<li>coffee</li>
<li>columns</li>
<li>divide-circle</li>
<li>divide-square</li>
<li>divide</li>
<li>frown</li>
<li>hexagon</li>
<li>key</li>
<li>meh</li>
<li>mouse-pointer</li>
<li>smile</li>
<li>tool</li>
<li>x-octagon</li>
</ul>

#### 현재 지원되는 모든 아이콘의 전체 목록

<ul style="-webkit-column-count: 4; -moz-column-count: 4; column-count: 4;">
<li>activity</li>
<li>airplay</li>
<li>alert-circle</li>
<li>alert-octagon</li>
<li>alert-triangle</li>
<li>align-center</li>
<li>align-justify</li>
<li>align-left</li>
<li>align-right</li>
<li>anchor</li>
<li>aperture</li>
<li>archive</li>
<li>arrow-down-circle</li>
<li>arrow-down-left</li>
<li>arrow-down-right</li>
<li>arrow-down</li>
<li>arrow-left-circle</li>
<li>arrow-left</li>
<li>arrow-right-circle</li>
<li>arrow-right</li>
<li>arrow-up-circle</li>
<li>arrow-up-left</li>
<li>arrow-up-right</li>
<li>arrow-up</li>
<li>at-sign</li>
<li>award</li>
<li>bar-chart-2</li>
<li>bar-chart</li>
<li>battery-charging</li>
<li>battery</li>
<li>bell-off</li>
<li>bell</li>
<li>bluetooth</li>
<li>bold</li>
<li>book-open</li>
<li>book</li>
<li>bookmark</li>
<li>box</li>
<li>briefcase</li>
<li>calendar</li>
<li>camera-off</li>
<li>camera</li>
<li>cast</li>
<li>check-circle</li>
<li>check-square</li>
<li>check</li>
<li>chevron-down</li>
<li>chevron-left</li>
<li>chevron-right</li>
<li>chevron-up</li>
<li>chevrons-down</li>
<li>chevrons-left</li>
<li>chevrons-right</li>
<li>chevrons-up</li>
<li>circle</li>
<li>clipboard</li>
<li>clock</li>
<li>cloud-drizzle</li>
<li>cloud-lightning</li>
<li>cloud-off</li>
<li>cloud-rain</li>
<li>cloud-snow</li>
<li>cloud</li>
<li>code</li>
<li>command</li>
<li>compass</li>
<li>copy</li>
<li>corner-down-left</li>
<li>corner-down-right</li>
<li>corner-left-down</li>
<li>corner-left-up</li>
<li>corner-right-down</li>
<li>corner-right-up</li>
<li>corner-up-left</li>
<li>corner-up-right</li>
<li>cpu</li>
<li>credit-card</li>
<li>crop</li>
<li>crosshair</li>
<li>database</li>
<li>delete</li>
<li>disc</li>
<li>dollar-sign</li>
<li>download-cloud</li>
<li>download</li>
<li>droplet</li>
<li>edit-2</li>
<li>edit-3</li>
<li>edit</li>
<li>external-link</li>
<li>eye-off</li>
<li>eye</li>
<li>fast-forward</li>
<li>feather</li>
<li>file-minus</li>
<li>file-plus</li>
<li>file-text</li>
<li>file</li>
<li>film</li>
<li>filter</li>
<li>flag</li>
<li>folder-minus</li>
<li>folder-plus</li>
<li>folder</li>
<li>gift</li>
<li>git-branch</li>
<li>git-commit</li>
<li>git-merge</li>
<li>git-pull-request</li>
<li>globe</li>
<li>grid</li>
<li>hard-drive</li>
<li>hash</li>
<li>headphones</li>
<li>heart</li>
<li>help-circle</li>
<li>home</li>
<li>image</li>
<li>inbox</li>
<li>info</li>
<li>italic</li>
<li>layers</li>
<li>layout</li>
<li>life-buoy</li>
<li>link-2</li>
<li>link</li>
<li>list</li>
<li>loader</li>
<li>lock</li>
<li>log-in</li>
<li>log-out</li>
<li>mail</li>
<li>map-pin</li>
<li>map</li>
<li>maximize-2</li>
<li>maximize</li>
<li>menu</li>
<li>message-circle</li>
<li>message-square</li>
<li>mic-off</li>
<li>mic</li>
<li>minimize-2</li>
<li>minimize</li>
<li>minus-circle</li>
<li>minus-square</li>
<li>minus</li>
<li>monitor</li>
<li>moon</li>
<li>more-horizontal</li>
<li>more-vertical</li>
<li>move</li>
<li>music</li>
<li>navigation-2</li>
<li>navigation</li>
<li>octagon</li>
<li>package</li>
<li>paperclip</li>
<li>pause-circle</li>
<li>pause</li>
<li>percent</li>
<li>phone-call</li>
<li>phone-forwarded</li>
<li>phone-incoming</li>
<li>phone-missed</li>
<li>phone-off</li>
<li>phone-outgoing</li>
<li>phone</li>
<li>pie-chart</li>
<li>play-circle</li>
<li>play</li>
<li>plus-circle</li>
<li>plus-square</li>
<li>plus</li>
<li>pocket</li>
<li>power</li>
<li>printer</li>
<li>radio</li>
<li>refresh-ccw</li>
<li>refresh-cw</li>
<li>repeat</li>
<li>rewind</li>
<li>rotate-ccw</li>
<li>rotate-cw</li>
<li>rss</li>
<li>save</li>
<li>scissors</li>
<li>search</li>
<li>send</li>
<li>server</li>
<li>settings</li>
<li>share-2</li>
<li>share</li>
<li>shield-off</li>
<li>shield</li>
<li>shopping-bag</li>
<li>shopping-cart</li>
<li>shuffle</li>
<li>sidebar</li>
<li>skip-back</li>
<li>skip-forward</li>
<li>slash</li>
<li>sliders</li>
<li>smartphone</li>
<li>speaker</li>
<li>square</li>
<li>star</li>
<li>stop-circle</li>
<li>sun</li>
<li>sunrise</li>
<li>sunset</li>
<li>table</li>
<li>tablet</li>
<li>tag</li>
<li>target</li>
<li>terminal</li>
<li>thermometer</li>
<li>thumbs-down</li>
<li>thumbs-up</li>
<li>toggle-left</li>
<li>toggle-right</li>
<li>trash-2</li>
<li>trash</li>
<li>trending-down</li>
<li>trending-up</li>
<li>triangle</li>
<li>truck</li>
<li>tv</li>
<li>type</li>
<li>umbrella</li>
<li>underline</li>
<li>unlock</li>
<li>upload-cloud</li>
<li>upload</li>
<li>user-check</li>
<li>user-minus</li>
<li>user-plus</li>
<li>user-x</li>
<li>user</li>
<li>users</li>
<li>video-off</li>
<li>video</li>
<li>voicemail</li>
<li>volume-1</li>
<li>volume-2</li>
<li>volume-x</li>
<li>volume</li>
<li>watch</li>
<li>wifi-off</li>
<li>wifi</li>
<li>wind</li>
<li>x-circle</li>
<li>x-square</li>
<li>x</li>
<li>zap-off</li>
<li>zap</li>
<li>zoom-in</li>
<li>zoom-out</li>
</ul>

## 메타데이터 파일 이름 변경하기

액션 메타데이터 파일은 두 YAML 형식을 모두 지원하지만, 릴리스 간에 메타데이터 파일 이름을 변경하면(`action.yml`에서 `action.yaml`로 또는 그 반대로) GitHub Marketplace에 게시된 이전 릴리스 버전에 영향을 줍니다. 파일 이름을 변경하면 이전 파일 이름과 연결된 모든 릴리스 버전이 GitHub Marketplace에서 숨겨집니다. 사용자는 여전히 소스 리포지토리를 통해 이전 릴리스 버전에 액세스할 수 있습니다.

액션의 새 버전을 릴리스할 때 메타데이터 파일 이름 변경 이후에 릴리스된 버전에만 GitHub Marketplace 태그가 있으며 GitHub Marketplace에 표시됩니다.
