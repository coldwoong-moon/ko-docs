<!-- 원문: https://docs.github.com/en/actions/reference/workflows-and-actions/dependency-caching | GitHub Actions  | 라이선스: CC BY 4.0 | 번역 상태: 완료 -->

# 종속성 캐싱 레퍼런스

워크플로의 종속성 캐싱 기능에 대한 정보를 찾아보세요.

## `cache` 액션 사용법

[`cache` 액션](https://github.com/actions/cache)은 캐시를 복원할 때 다음 순서를 시도합니다.

1. 먼저 제공된 `key`와 정확히 일치하는 항목을 검색합니다.
1. 정확히 일치하는 항목이 없으면 `key`의 부분 일치 항목을 검색합니다.
1. 여전히 일치하는 항목이 없고 `restore-keys`를 제공한 경우, 이러한 키에서 부분 일치 항목을 순차적으로 확인합니다. 자세한 내용은 [캐시 키 일치](#cache-key-matching)를 참고하세요.

제공된 `key`와 정확히 일치하는 항목이 있으면 캐시 적중으로 간주됩니다. 제공된 `key`와 정확히 일치하는 캐시가 없으면 캐시 누락으로 간주됩니다. 캐시 누락 시 작업이 성공적으로 완료되면 액션이 자동으로 새 캐시를 만듭니다. 새 캐시는 제공한 `key`를 사용하며 `path`에 지정한 파일을 포함합니다. 처리 방식에 대한 자세한 내용은 [캐시 적중 및 누락](#cache-hits-and-misses)을 참고하세요.

기존 캐시의 내용은 변경할 수 없습니다. 대신 새 키로 새 캐시를 만들 수 있습니다.

### `cache` 액션의 입력 매개변수

- `key`: **필수** 캐시를 저장할 때 만들어지고 캐시를 검색하는 데 사용되는 키입니다. 변수, 컨텍스트 값, 정적 문자열, 함수의 모든 조합이 될 수 있습니다. 키의 최대 길이는 512자이며, 최대 길이보다 긴 키를 사용하면 액션이 실패합니다.
- `path`: **필수** 캐시하거나 복원할 러너의 경로입니다.

    - 단일 경로를 지정하거나 여러 경로를 각각 별도의 줄에 추가할 수 있습니다. 예를 들면 다음과 같습니다.

        ```yaml
        - name: Cache Gradle packages
          uses: actions/cache@v4
          with:
            path: |
              ~/.gradle/caches
              ~/.gradle/wrapper
        ```

    - 디렉터리나 단일 파일을 지정할 수 있으며 글롭 패턴이 지원됩니다.
    - 절대 경로 또는 작업 영역 디렉터리를 기준으로 하는 상대 경로를 지정할 수 있습니다.

- `restore-keys`: **선택** 대체 복원 키가 포함된 문자열이며, 각 복원 키는 새 줄에 배치됩니다. `key`에 대한 캐시 적중이 발생하지 않으면 이러한 복원 키를 제공된 순서대로 순차적으로 사용해 캐시를 찾아 복원합니다. 예를 들면 다음과 같습니다.

    ```yaml
    restore-keys: |
      npm-feature-${{ hashFiles('package-lock.json') }}
      npm-feature-
      npm-
    ```

- `enableCrossOsArchive`: **선택** 활성화하면 캐시가 만들어진 운영 체제와 관계없이 Windows 러너가 캐시를 저장하거나 복원할 수 있게 하는 불리언 값입니다. 이 매개변수를 설정하지 않으면 기본값은 `false`입니다. 자세한 내용은 Actions Cache 문서의 [Cross OS cache](https://github.com/actions/cache/blob/main/tips-and-workarounds.md#cross-os-cache)를 참고하세요.

!!! note "Note"

    캐시 경로의 파일에 액세스 토큰이나 로그인 자격 증명 같은 민감한 정보를 저장하지 않는 것이 좋습니다. 읽기 권한이 있는 사람은 누구나 리포지토리에 풀 리퀘스트를 만들고 캐시의 내용에 액세스할 수 있습니다. 또한 리포지토리의 포크는 베이스 브랜치에 풀 리퀘스트를 만들고 베이스 브랜치의 캐시에 액세스할 수 있습니다.

### `cache` 액션의 출력 매개변수

- `cache-hit`: 키와 정확히 일치하는 항목이 발견되었는지 나타내는 불리언 값입니다.

### 캐시 적중 및 누락

`key`가 기존 캐시와 정확히 일치하면 *캐시 적중*이라고 하며, 액션은 캐시된 파일을 `path` 디렉터리로 복원합니다.

`key`가 기존 캐시와 일치하지 않으면 *캐시 누락*이라고 하며, 작업이 성공적으로 완료되면 새 캐시가 자동으로 만들어집니다.

캐시 누락이 발생하면 액션은 지정된 `restore-keys`에서도 일치하는 항목을 검색합니다.

1. `restore-keys`를 제공하면 `cache` 액션은 `restore-keys` 목록과 일치하는 캐시를 순차적으로 검색합니다.

    - 정확히 일치하는 항목이 있으면 액션은 캐시의 파일을 `path` 디렉터리로 복원합니다.
    - 정확히 일치하는 항목이 없으면 액션은 복원 키의 부분 일치 항목을 검색합니다. 액션이 부분 일치 항목을 찾으면 가장 최근 캐시가 `path` 디렉터리로 복원됩니다.

1. `cache` 액션이 완료되고 작업의 다음 단계가 실행됩니다.
1. 작업이 성공적으로 완료되면 액션은 `path` 디렉터리의 내용으로 새 캐시를 자동으로 만듭니다.

캐시 일치 프로세스에 대한 더 자세한 설명은 [캐시 키 일치](#cache-key-matching)를 참고하세요.

### `cache` 액션을 사용하는 예

이 예에서는 `package-lock.json` 파일의 패키지가 변경되거나 러너의 운영 체제가 변경되면 새 캐시를 만듭니다. 캐시 키는 컨텍스트와 표현식을 사용해 러너의 운영 체제와 `package-lock.json` 파일의 SHA-256 해시가 포함된 키를 생성합니다.

```yaml
name: Caching with npm
on: push
jobs:
  build:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v6

      - name: Cache node modules
        id: cache-npm
        uses: actions/cache@v4
        env:
          cache-name: cache-node-modules
        with:
          # npm cache files are stored in `~/.npm` on Linux/macOS
          path: ~/.npm
          key: ${{ runner.os }}-build-${{ env.cache-name }}-${{ hashFiles('**/package-lock.json') }}
          restore-keys: |
            ${{ runner.os }}-build-${{ env.cache-name }}-
            ${{ runner.os }}-build-
            ${{ runner.os }}-

      - if: ${{ steps.cache-npm.outputs.cache-hit != 'true' }}
        name: List the state of node modules
        continue-on-error: true
        run: npm list

      - name: Install dependencies
        run: npm install

      - name: Build
        run: npm run build

      - name: Test
        run: npm test
```

### 컨텍스트를 사용해 캐시 키 만들기

캐시 키에는 GitHub Actions에서 지원하는 모든 컨텍스트, 함수, 리터럴, 연산자를 포함할 수 있습니다. 자세한 내용은 [컨텍스트 레퍼런스](contexts.md)와 [워크플로와 액션에서 표현식 평가하기](expressions.md)를 참고하세요.

표현식을 사용해 `key`를 만들면 종속성이 변경될 때 새 캐시를 자동으로 만들 수 있습니다.

예를 들어 npm `package-lock.json` 파일의 해시를 계산하는 표현식을 사용해 `key`를 만들 수 있습니다. 그러면 `package-lock.json` 파일을 구성하는 종속성이 변경될 때 캐시 키가 변경되고 새 캐시가 자동으로 만들어집니다.

```yaml
npm-${{ hashFiles('package-lock.json') }}
```

GitHub는 표현식 `hash "package-lock.json"`을 평가해 최종 `key`를 도출합니다.

```yaml
npm-d5ea0750
```

### `cache` 액션의 출력 사용하기

`cache` 액션의 출력을 사용하면 캐시 적중 또는 누락이 발생했는지에 따라 작업을 수행할 수 있습니다. 지정된 `key`에 대한 캐시와 정확히 일치하는 항목이 발견되면 `cache-hit` 출력이 `true`로 설정됩니다.

위의 예제 워크플로에는 캐시 누락이 발생한 경우 Node 모듈의 상태를 나열하는 단계가 있습니다.

```yaml
- if: ${{ steps.cache-npm.outputs.cache-hit != 'true' }}
  name: List the state of node modules
  continue-on-error: true
  run: npm list
```

## 캐시 키 일치

`cache` 액션은 먼저 워크플로 실행이 포함된 브랜치에서 `key`와 캐시 *버전*에 대한 캐시 적중을 검색합니다. 적중이 없으면 `key`의 접두사 일치 항목을 검색하고, 그래도 적중이 없으면 `restore-keys`와 *버전*을 검색합니다. 현재 브랜치에서 여전히 적중이 없으면 `cache` 액션은 기본 브랜치에서 같은 단계를 다시 시도합니다. 검색 중에는 범위 제한이 적용됩니다. 자세한 내용은 [캐시 액세스 제한](#restrictions-for-accessing-a-cache)을 참고하세요.

캐시 버전은 캐시를 만드는 동안 사용된 `path`와 압축 도구의 메타데이터를 캐시에 표시하는 방법입니다. 이렇게 하면 캐시를 사용하는 워크플로 실행이 실제로 압축을 풀고 사용할 수 있는 캐시와 고유하게 일치합니다. 자세한 내용은 Actions Cache 문서의 [Cache Version](https://github.com/actions/cache#cache-version)을 참고하세요.

`restore-keys`를 사용하면 `key`에서 캐시 누락이 발생할 때 사용할 대체 복원 키 목록을 지정할 수 있습니다. 가장 구체적인 것부터 가장 덜 구체적인 것 순으로 여러 복원 키를 만들 수 있습니다. `cache` 액션은 `restore-keys`를 순서대로 검색합니다. 키가 직접 일치하지 않으면 액션은 복원 키를 접두사로 갖는 키를 검색합니다. 복원 키에 부분 일치 항목이 여러 개 있으면 액션은 가장 최근에 만들어진 캐시를 반환합니다.

### 여러 복원 키를 사용하는 예

```yaml
restore-keys: |
  npm-feature-${{ hashFiles('package-lock.json') }}
  npm-feature-
  npm-
```

러너는 표현식을 평가하며, 이는 다음 `restore-keys`로 확인됩니다.

```yaml
restore-keys: |
  npm-feature-d5ea0750
  npm-feature-
  npm-
```

복원 키 `npm-feature-`는 문자열 `npm-feature-`로 시작하는 모든 키와 일치합니다. 예를 들어 `npm-feature-fd3052de`와 `npm-feature-a9b253ff` 키는 모두 복원 키와 일치합니다. 가장 최근에 만들어진 캐시가 사용됩니다. 이 예의 키는 다음 순서로 검색됩니다.

1. **`npm-feature-d5ea0750`**은 특정 해시와 일치합니다.
1. **`npm-feature-`**는 `npm-feature-` 접두사가 붙은 캐시 키와 일치합니다.
1. **`npm-`**는 `npm-` 접두사가 붙은 모든 키와 일치합니다.

#### 검색 우선순위의 예

```yaml
key:
  npm-feature-d5ea0750
restore-keys: |
  npm-feature-
  npm-
```

예를 들어 풀 리퀘스트에 `feature` 브랜치가 포함되어 있고 기본 브랜치(`main`)를 대상으로 하는 경우 액션은 다음 순서로 `key`와 `restore-keys`를 검색합니다.

1. `feature` 브랜치의 키 `npm-feature-d5ea0750`
1. `feature` 브랜치의 키 `npm-feature-`
1. `feature` 브랜치의 키 `npm-`
1. `main` 브랜치의 키 `npm-feature-d5ea0750`
1. `main` 브랜치의 키 `npm-feature-`
1. `main` 브랜치의 키 `npm-`

## 특정 패키지 관리자용 `setup-*` 액션

아래에 나열된 패키지 관리자를 캐시하는 경우, 해당 setup-* 액션을 사용하면 최소한의 구성만 필요하며 종속성 캐시를 만들고 복원해 줍니다.

| 패키지 관리자     | 캐싱용 setup-* 액션                                                                        |
| ------------------- | ------------------------------------------------------------------------------------------------- |
| npm, Yarn, pnpm     | [setup-node](https://github.com/actions/setup-node#caching-global-packages-data)                  |
| pip, pipenv, Poetry | [setup-python](https://github.com/actions/setup-python#caching-packages-dependencies)             |
| Gradle, Maven       | [setup-java](https://github.com/actions/setup-java#caching-packages-dependencies)                 |
| RubyGems            | [setup-ruby](https://github.com/ruby/setup-ruby#caching-bundle-install-automatically)             |
| Go `go.sum`         | [setup-go](https://github.com/actions/setup-go#caching-dependency-files-and-build-outputs)        |
| .NET NuGet          | [setup-dotnet](https://github.com/actions/setup-dotnet?tab=readme-ov-file#caching-nuget-packages) |

## 캐시 액세스 제한

액세스 제한은 서로 다른 브랜치나 태그 사이에 논리적 경계를 만들어 캐시 격리와 보안을 제공합니다.
워크플로 실행은 현재 브랜치 또는 기본 브랜치(일반적으로 `main`)에서 만들어진 캐시를 복원할 수 있습니다. 풀 리퀘스트에 대해 워크플로 실행이 트리거되면 포크된 리포지토리의 베이스 브랜치를 포함해 베이스 브랜치에서 만들어진 캐시도 복원할 수 있습니다. 예를 들어 `feature-b` 브랜치의 베이스 브랜치가 `feature-a`이면 풀 리퀘스트에서 트리거된 워크플로 실행은 기본 `main` 브랜치, 베이스 `feature-a` 브랜치, 현재 `feature-b` 브랜치에서 만들어진 캐시에 액세스할 수 있습니다.

워크플로 실행은 하위 브랜치나 형제 브랜치에 대해 만들어진 캐시를 복원할 수 없습니다. 예를 들어 하위 `feature-b` 브랜치에 대해 만들어진 캐시는 상위 `main` 브랜치에서 트리거된 워크플로 실행에서 액세스할 수 없습니다. 마찬가지로 베이스가 `main`인 `feature-a` 브랜치에 대해 만들어진 캐시는 베이스가 `main`인 형제 `feature-c` 브랜치에서 액세스할 수 없습니다. 워크플로 실행은 다른 태그 이름에 대해 만들어진 캐시도 복원할 수 없습니다. 예를 들어 베이스가 `main`인 태그 `release-a`에 대해 만들어진 캐시는 베이스가 `main`인 태그 `release-b`에 대해 트리거된 워크플로 실행에서 액세스할 수 없습니다.

풀 리퀘스트에서 트리거된 워크플로 실행이 캐시를 만들면 캐시는 병합 참조(`refs/pull/.../merge`)에 대해 만들어집니다. 따라서 캐시의 범위가 제한되며 풀 리퀘스트의 다시 실행으로만 복원할 수 있습니다. 베이스 브랜치나 해당 베이스 브랜치를 대상으로 하는 다른 풀 리퀘스트에서는 복원할 수 없습니다.

리포지토리의 여러 워크플로 실행이 캐시를 공유할 수 있습니다. 워크플로 실행에서 브랜치에 대해 만들어진 캐시는 같은 리포지토리와 브랜치의 다른 워크플로 실행에서 액세스하고 복원할 수 있습니다.

## 신뢰도가 낮은 워크플로 트리거의 캐시 액세스

일부 워크플로는 포크 풀 리퀘스트나 이슈 댓글처럼 리포지토리에 대한 쓰기 권한이 없는 사람이 시작할 수 있는 이벤트에 대한 응답으로 실행됩니다. 이러한 이벤트가 기본 브랜치의 컨텍스트에서 실행되면, 나중에 더 많은 권한을 가진 워크플로가 복원하고 신뢰하게 될 악의적인 캐시를 쓰는 데 사용될 수 있습니다. 이러한 종류의 공격을 *캐시 포이즈닝*이라고 합니다.

이 위험을 줄이기 위해 다음 워크플로 트리거만 기본 브랜치의 범위에서 캐시를 만들거나 덮어쓸 수 있습니다.

- `push`
- `workflow_dispatch`
- `repository_dispatch`
- `delete`
- `registry_package`
- `page_build`
- `schedule`

기본 브랜치로 확인되는 다른 이벤트로 트리거된 실행에는 기본 브랜치 범위의 캐시에 대한 읽기 전용 액세스 권한이 부여됩니다. 이러한 실행은 기존 캐시를 복원할 수 있지만 캐시를 만들거나 덮어쓸 수는 없습니다. 여기에는 `pull_request_target`, `issue_comment`, `workflow_run`처럼 리포지토리 외부의 사람이 페이로드나 시작 actor에 영향을 줄 수 있는 트리거가 포함됩니다. 리포지토리는 쓰기 가능한 `cache-mode`를 명시적으로 선언해 특정 워크플로나 작업에 대해 이 제한을 옵트아웃할 수 있습니다. [신뢰할 수 없는 트리거에 대한 기본 캐시 제한 우회하기](#bypassing-the-default-untrusted-trigger-cache-restriction)를 참고하세요.

`pull_request` 이벤트는 영향을 받지 않습니다. `pull_request` 실행에서 만들어진 캐시는 이미 병합 참조(`refs/pull/.../merge`)로 범위가 지정되어 있으며 기본 브랜치의 범위에 쓸 수 없습니다. 자세한 내용은 [캐시 액세스 제한](#restrictions-for-accessing-a-cache)을 참고하세요.

읽기 전용 캐시 액세스 권한이 있는 실행이 캐시를 저장하려고 하면 저장은 실패하지만 단계와 작업은 실패하지 않습니다. 워크플로는 계속되며 실패는 워크플로 로그에 경고로 보고됩니다. 이 경우 다음을 고려하세요.

- 기본 브랜치 범위에서 캐싱의 성능 이점을 유지하려면 캐시를 계속 업데이트하는 신뢰할 수 있는 워크플로가 있는지 확인하세요. 예를 들면 기본 브랜치에 대한 `push`로 트리거되는 CI 빌드입니다. 그러면 `pull_request_target`처럼 신뢰도가 낮은 이벤트로 트리거된 워크플로가 이러한 캐시 항목을 복원할 수 있습니다.
- 신뢰도가 낮은 워크플로에서는 `actions/cache/restore` 같은 복원 전용 캐시 작업으로 전환해 의도한 캐시 사용을 명확히 하고 워크플로 실행 로그의 경고를 방지하세요.

## `cache-mode`로 캐시 액세스 제어하기

`cache-mode` 워크플로 키를 사용해 작업에 필요한 최소한의 캐시 액세스 권한을 부여하세요. 워크플로 수준, 작업 수준 또는 둘 다에서 `cache-mode`를 설정할 수 있습니다. 작업 수준 값은 해당 작업에 대한 워크플로 수준 값을 재정의합니다. 구문은 [GitHub Actions 워크플로 구문](workflow-syntax.md#cache-mode)을 참고하세요.

`cache-mode`는 작업의 토큰에 부여되는 캐시 액세스를 제어하며, 범위가 지정된 캐시 토큰으로 적용됩니다. 이 키는 다음 값을 허용합니다.

| 값 | 캐시 복원 | 캐시 저장 |
| ----- | --- | --- |
| `read` | 예 | 아니요 |
| `write` | 예 | 예 |
| `write-only` | 아니요 | 예 |
| `none` | 아니요 | 아니요 |

`cache-mode`를 생략하면 트리거 유형에 따라 `read` 또는 `write` 기본값이 사용됩니다. [기본값](#defaults)과 [신뢰할 수 없는 트리거에 대한 기본 캐시 제한 우회하기](#bypassing-the-default-untrusted-trigger-cache-restriction)를 참고하세요.

### 기본값

| 구성 | 트리거 유형 | 유효 액세스 |
| --- | --- | --- |
| `cache-mode` 생략 | 신뢰할 수 있음 | `write` |
| `cache-mode` 생략 | 신뢰도가 낮음 | `read` |
| `cache-mode: write` | 신뢰할 수 있음 또는 신뢰도가 낮음 | `write` |
| `cache-mode: write-only` | 신뢰할 수 있음 또는 신뢰도가 낮음 | `write-only` |
| `cache-mode: read` | 신뢰할 수 있음 또는 신뢰도가 낮음 | `read` |
| `cache-mode: none` | 신뢰할 수 있음 또는 신뢰도가 낮음 | `none` |

신뢰할 수 있는 트리거와 신뢰도가 낮은 트리거의 구분은 [신뢰도가 낮은 워크플로 트리거의 캐시 액세스](#cache-access-for-low-trust-workflow-triggers)를 참고하세요.

러너는 `ACTIONS_CACHE_MODE` 환경 변수에 유효 모드를 노출하며, `actions/cache` 액션과 `@actions/cache` 툴킷은 이를 따릅니다. 모드가 읽기를 허용하지 않으면(`none` 또는 `write-only`) 복원을 건너뛰고, 모드가 쓰기를 허용하지 않으면(`none` 또는 `read`) 저장을 건너뜁니다. 모드 때문에 캐시 작업을 건너뛰면 액션은 정보 메시지를 로그에 남기고 단계와 실행은 실패 없이 계속됩니다. 건너뛴 복원은 캐시 누락으로 취급되며, 건너뛴 저장은 단순히 수행되지 않습니다.

!!! note "Note"

    `ACTIONS_CACHE_MODE`는 JavaScript 및 Docker 컨테이너 액션의 환경에서만 설정됩니다. 복합 액션의 `run` 단계를 포함해 `run` 단계에서는 사용할 수 없습니다.

### 재사용 가능한 워크플로의 캐시 액세스

`cache-mode`는 호출자 워크플로에서 이 워크플로가 호출하는 재사용 가능한 워크플로로 전파됩니다. 호출하는 작업에 명시적으로 설정되었거나 호출자 워크플로에서 상속된 `cache-mode`는 호출된 워크플로가 요청할 수 있는 캐시 액세스를 제한합니다.

호출하는 작업이 명시적인 `cache-mode`를 설정하지도 상속하지도 않으면, 호출하는 쪽의 신뢰도가 낮은 트리거의 기본값이 `read`이더라도 호출되는 워크플로가 명시적으로 `write`를 요청할 수 있습니다. 호출되는 워크플로를 읽기 전용 접근으로 제한하려면 그 워크플로를 호출하는 작업에 `cache-mode: read`를 설정합니다.

호출된 워크플로가 이 명시적 제한을 초과하는 액세스를 요청하는 `cache-mode`를 선언하면 실행이 시작되지 않고 GitHub가 유효성 검사 오류를 보고합니다. 예를 들어 최대 `read`를 허용하는 호출자는 `write`를 선언하는 워크플로를 호출할 수 없습니다. `read`와 `write-only`는 서로 겹치지 않는 다른 기능을 부여하므로 둘 사이의 불일치도 초과 요청입니다. 예를 들어 `write-only` 호출자는 `read`를 선언하는 워크플로를 호출할 수 없습니다. 재사용 가능한 워크플로 호출에 대한 자세한 내용은 [워크플로 재사용하기](../../how-tos/reuse-automations/reuse-workflows.md#controlling-cache-access-in-reusable-workflows)를 참고하세요.

### 신뢰할 수 없는 트리거에 대한 기본 캐시 제한 우회하기

`cache-mode: write` 또는 `cache-mode: write-only`를 명시적으로 선언한 작업이나 워크플로는, 그러지 않았다면 신뢰도가 낮은 이벤트로 트리거된 실행에 적용되었을 안전한 읽기 전용 기본값을 재정의합니다. [신뢰도가 낮은 워크플로 트리거의 캐시 액세스](#cache-access-for-low-trust-workflow-triggers)를 참고하세요.

!!! warning "Warning"

    `cache-mode: write` 또는 `cache-mode: write-only`를 명시적으로 선언하면, 신뢰할 수 없는 트리거에 대한 기본 읽기 전용 권한이 방지하도록 설계된 캐시 포이즈닝 위험이 다시 발생합니다. `pull_request_target`, `issue_comment`, `workflow_run`처럼 신뢰할 수 없는 트리거에서 실행되는 워크플로가 쓰기 가능한 `cache-mode`를 선언하면, 워크플로의 취약점이나 신뢰할 수 없는 코드 실행이 캐시를 저장하는 데 사용될 수 있습니다. 그러면 나중에 해당 캐시를 복원하는, 더 많은 권한을 가진 워크플로가 공격자가 제어하는 콘텐츠를 실행할 수 있습니다.

신뢰도가 낮은 트리거가 있는 워크플로에 쓰기 가능한 `cache-mode`를 선언하기 전에, 범위가 더 좁은 완화 조치로 요구 사항을 충족할 수 있는지 고려하세요.

- 작업에 `cache-mode: read`를 명시적으로 선언해 안전한 캐시 액세스 제한을 유지하고, 대신 `push`로 트리거되는 신뢰할 수 있는 워크플로가 캐시를 유지 관리하게 하세요. [신뢰도가 낮은 워크플로 트리거의 캐시 액세스](#cache-access-for-low-trust-workflow-triggers)를 참고하세요.
- 신뢰도가 낮은 트리거에서는 캐시에 쓰기 전에 신뢰할 수 없는 입력을 처리하지 않는 작업에만 쓰기 가능한 `cache-mode`를 선언하세요. 여기에는 포크나 풀 리퀘스트 같은 신뢰할 수 없는 소스에서 체크아웃한 코드가 포함됩니다.
- 안전한 기본값을 재정의하는 경우, 결과 캐시를 복원하는 모든 워크플로에서 해당 캐시를 신뢰할 수 없는 것으로 취급하고, 시크릿에 대한 쓰기 권한이나 상승된 권한이 있는 실행으로 복원하지 마세요.
- [캐시를 안전하게 사용하기 위한 모범 사례](#best-practices-for-using-caches-securely)의 지침을 따르세요.

## 캐시를 안전하게 사용하기 위한 모범 사례

캐시 내용은 서명되거나 검증되지 않으며, 캐시를 읽을 수 있는 모든 워크플로 실행이 그 내용을 추출할 수 있습니다. 추출된 캐시는 이후 워크플로 실행에서 실행되는 파일을 수정해 악의적인 코드 실행으로 이어질 수 있습니다. 캐시 사용의 보안 위험을 줄이려면 다음 관행을 따르세요.

- **캐시에 민감한 정보를 저장하지 마세요.** 리포지토리에 풀 리퀘스트를 열 수 있는 사람은 누구나 베이스 브랜치에 있는 캐시의 내용을 읽을 수 있습니다. 캐시된 경로에 시크릿, 토큰 또는 자격 증명을 쓰지 마세요. 대신 민감한 값을 시크릿으로 저장하세요. [시크릿](../../concepts/security/secrets.md)을 참고하세요.
- **신뢰할 수 있는 트리거에서 캐시를 저장하세요.** 캐시 쓰기를 신뢰할 수 있는 actor(일반적으로 리포지토리에 쓰기 권한이 있는 사람)가 트리거한 워크플로로 제한하세요. 캐시에 쓸 수 있는 워크플로 트리거를 제한하기 위해 적용되는 기본 제한은 [신뢰도가 낮은 워크플로 트리거의 캐시 액세스](#cache-access-for-low-trust-workflow-triggers)를 참고하세요. 또한 배포 보호 규칙이 있는 환경을 사용해 캐시를 수정할 수 있는 워크플로를 더 제한하는 것을 고려하세요. [배포용 환경 관리하기](../../how-tos/deploy/configure-and-manage-deployments/manage-environments.md)를 참고하세요.
- **워크플로 보안 모범 사례를 따라 워크플로를 강화하세요.** 캐시 쓰기 권한이 있는 워크플로를 워크플로 취약점에 대해 강화된 워크플로로 제한하세요. 코드 실행과 악의적인 캐시 항목 유입으로 이어질 수 있는 워크플로의 취약점을 방지하려면 [안전한 사용 레퍼런스](../security/secure-use.md#writing-workflows)의 지침을 따르세요.

워크플로 보안에 대한 더 폭넓은 지침은 [안전한 사용 레퍼런스](../security/secure-use.md)를 참고하세요.

## 사용 제한 및 제거 정책

GitHub는 스토리지 비용을 관리하고 남용을 방지하기 위해 캐시 스토리지와 보존에 제한을 적용합니다. 이러한 제한을 이해하면 캐시 사용을 최적화하는 데 도움이 됩니다.

### 기본 제한

GitHub는 7일 넘게 액세스되지 않은 모든 캐시 항목을 제거합니다. 저장할 수 있는 캐시 수에는 제한이 없지만 리포지토리에 있는 모든 캐시의 총 크기는 제한됩니다. 기본적으로 제한은 리포지토리당 10GB이지만 엔터프라이즈 소유자, 조직 소유자 또는 리포지토리 관리자가 이 제한을 늘릴 수 있습니다. 10GB를 초과하는 사용량은 계정에 청구됩니다. 리포지토리가 최대 캐시 스토리지에 도달하면 캐시 제거 정책은 마지막 액세스 날짜가 가장 오래된 것부터 가장 최근 것 순으로 캐시를 삭제해 공간을 확보합니다.

제한을 초과하면 GitHub는 새 캐시를 저장하지만 총 크기가 리포지토리 제한보다 작아질 때까지 캐시를 제거하기 시작합니다. 캐시 제거 프로세스로 인해 캐시가 높은 빈도로 만들어지고 삭제되는 캐시 스래싱이 발생할 수 있습니다. 이를 줄이려면 리포지토리의 캐시를 검토하고, 특정 워크플로에서 캐싱을 제거하거나 캐시 크기를 늘리는 등의 수정 조치를 취할 수 있습니다. 이 기능은 등록된 결제 수단이 있고 캐시 설정을 구성해 옵트인한 사용자만 사용할 수 있습니다. [캐시 관리하기](../../how-tos/manage-workflow-runs/manage-caches.md)를 참고하세요.

리포지토리당 분당 최대 200회의 업로드 속도로 캐시 항목을 만들고, 리포지토리당 분당 1500회의 다운로드 속도로 다운로드할 수 있습니다. 이 속도를 초과하면 해당 속도 제한이 재설정될 때까지 이후의 캐시 업로드 또는 다운로드 시도가 실패합니다. 속도 제한이 재설정될 때까지의 시간은 응답의 `Retry-After` 헤더에 반환됩니다. GitHub Actions 속도 제한에 대한 자세한 내용은 [Actions 제한](../limits.md)을 참고하세요.

### 캐시 크기 늘리기

캐시 항목이 제거되는 속도를 줄이려면 Actions 설정에서 캐시의 스토리지 제한을 늘릴 수 있습니다. 사용자가 소유한 리포지토리는 리포지토리당 최대 10TB까지 구성할 수 있습니다. 조직이 소유한 리포지토리의 경우 구성 가능한 최대 제한은 조직의 설정에 따라 결정됩니다. 엔터프라이즈가 소유한 조직의 경우 구성 가능한 최대 제한은 엔터프라이즈의 설정에 따라 결정됩니다. 기본값인 10GB를 초과해 제한을 늘리면 해당 스토리지를 사용하는 경우 추가 비용이 발생합니다.

자세한 내용은 다음을 참고하세요.

- [리포지토리의 GitHub Actions 설정 관리하기](https://docs.github.com/en/repositories/managing-your-repositorys-settings-and-features/enabling-features-for-your-repository/managing-github-actions-settings-for-a-repository#configuring-cache-settings-for-your-repository)
- [조직의 GitHub Actions 비활성화 또는 제한하기](https://docs.github.com/en/organizations/managing-organization-settings/disabling-or-limiting-github-actions-for-your-organization#managing-github-actions-cache-storage-for-your-organization)
- [엔터프라이즈에서 GitHub Actions 정책 적용하기](https://docs.github.com/en/admin/enforcing-policies/enforcing-policies-for-your-enterprise/enforcing-policies-for-github-actions-in-your-enterprise#artifact-and-log-retention)

추가 스토리지 사용은 GitHub Actions 또는 Actions Cache Storage SKU에 설정된 예산으로도 제어됩니다. 제한이 구성되어 있고 예산을 초과하면, 청구 상태가 해결되거나 캐시가 만료되거나 명시적으로 삭제되어 사용량이 무료 제한인 10GB 아래로 내려갈 때까지 캐시가 읽기 전용이 됩니다. 예산을 설정하는 방법에 대한 자세한 내용은 [종량제 제품 지출을 제어하는 예산 설정하기](https://docs.github.com/en/billing/how-tos/set-up-budgets)를 참고하세요.

Actions Cache Storage SKU 예산을 청구 기간 동안 구성된 스토리지를 사용하는 총비용보다 낮게 설정하면 캐시가 자주 읽기 전용 모드로 전환될 수 있습니다. 예를 들어 SKU의 예산이 $0이고 리포지토리의 최대 캐시 크기를 20GB로 구성한 경우, 스토리지가 무료 임계값을 초과하는 즉시 캐시가 읽기 전용 모드로 전환됩니다.

다음은 Actions Cache Storage SKU에 설정할 예산을 정하는 데 참고할 수 있는 예시 월별 비용입니다.

| 캐시 크기 | 월별 비용(전체를 사용하는 경우) |
| ---------- | -------------------------------- |
| 50 GB      | $2.80                            |
| 200 GB     | $13.30                           |
| 1000 GB    | $69.30                           |

## 다음 단계

종속성 캐시를 관리하려면 [캐시 관리하기](../../how-tos/manage-workflow-runs/manage-caches.md)를 참고하세요.
