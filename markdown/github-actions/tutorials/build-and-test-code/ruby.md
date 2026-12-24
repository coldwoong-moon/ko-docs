<!-- 원문: https://docs.github.com/en/actions/tutorials/build-and-test-code/ruby | GitHub Actions  | 라이선스: CC BY 4.0 | 번역 상태: 완료 -->

# Ruby 빌드와 테스트

Ruby 프로젝트를 빌드하고 테스트하는 지속적 통합(CI) 워크플로를 만들 수 있습니다.

## 소개

이 가이드에서는 Ruby 애플리케이션을 빌드하고 테스트하는 지속적 통합(CI) 워크플로를 만드는 방법을 보여 줍니다. CI 테스트가 통과하면 코드를 배포하거나 gem을 게시할 수 있습니다.

## 사전 요구 사항

Ruby, YAML, 워크플로 구성 옵션, 워크플로 파일을 만드는 방법을 기본적으로 이해하고 있는 것이 좋습니다. 자세한 내용은 다음을 참고하세요.

- [GitHub Actions 알아보기](../../how-tos/write-workflows/index.md)
- [Ruby in 20 minutes](https://www.ruby-lang.org/en/documentation/quickstart/)

## Ruby 워크플로 템플릿 사용하기

빠르게 시작하려면 리포지토리의 `.github/workflows` 디렉터리에 워크플로 템플릿을 추가하세요.

GitHub는 대부분의 Ruby 프로젝트에서 작동하는 Ruby용 워크플로 템플릿을 제공합니다. 이 가이드의 이후 섹션에서는 이 워크플로 템플릿을 사용자 지정하는 방법의 예를 제공합니다.

1. GitHub에서 리포지토리의 기본 페이지로 이동합니다.
1. 리포지토리 이름 아래에서 **Actions**를 클릭합니다.

    !["github/docs" 리포지토리의 탭 스크린샷. "Actions" 탭이 주황색 윤곽선으로 강조되어 있습니다.](../../../../github-actions/img/help/repository/actions-tab-global-nav-update.png.webp)

1. 리포지토리에 이미 워크플로가 있으면 **New workflow**를 클릭합니다.
1. "Choose a workflow" 페이지에 권장 워크플로 템플릿 모음이 표시됩니다. "ruby"를 검색합니다.
1. **Continuous integration**을 클릭해 워크플로 모음을 필터링합니다.
1. "Ruby" 워크플로에서 **Configure**를 클릭합니다.

1. 워크플로를 필요에 따라 편집합니다. 예를 들어 사용하려는 Ruby 버전을 변경합니다.

    !!! note "Note"

        - 이 워크플로 템플릿에는 GitHub에서 인증하지 않은 액션이 포함되어 있습니다. 타사에서 제공하는 액션에는 별도의 서비스 약관, 개인정보처리방침, 지원 문서가 적용됩니다.
        - 타사의 액션을 사용하는 경우 커밋 SHA로 지정된 버전을 사용해야 합니다. 액션이 수정되어 최신 버전을 사용하려면 SHA를 업데이트해야 합니다. 태그나 브랜치를 참조해 버전을 지정할 수 있지만 액션이 경고 없이 변경될 수 있습니다. 자세한 내용은 [안전한 사용 레퍼런스](../../reference/security/secure-use.md#using-third-party-actions)를 참고하세요.

1. **Commit changes**를 클릭합니다.

    `ruby.yml` 워크플로 파일이 리포지토리의 `.github/workflows` 디렉터리에 추가됩니다.

## Ruby 버전 지정하기

Ruby 버전을 지정하는 가장 쉬운 방법은 GitHub의 Ruby 조직에서 제공하는 `ruby/setup-ruby` 액션을 사용하는 것입니다. 이 액션은 워크플로의 각 작업 실행에 대해 지원되는 모든 Ruby 버전을 `PATH`에 추가합니다. 자세한 내용과 사용할 수 있는 Ruby 버전은 [`ruby/setup-ruby`](https://github.com/ruby/setup-ruby)를 참고하세요.

Ruby의 `ruby/setup-ruby` 액션은 여러 러너와 여러 Ruby 버전에서 일관된 동작을 보장하므로 GitHub Actions에서 Ruby를 사용하는 권장 방법입니다.

`setup-ruby` 액션은 Ruby 버전을 입력으로 받아 러너에 해당 버전을 구성합니다.

```yaml
# This workflow uses actions that are not certified by GitHub.
# They are provided by a third-party and are governed by
# separate terms of service, privacy policy, and support
# documentation.
steps:
- uses: actions/checkout@v6
- uses: ruby/setup-ruby@ec02537da5712d66d4d50a0f33b7eb52773b5ed1
  with:
    ruby-version: '3.1' # Not needed with a .ruby-version file
- run: bundle install
- run: bundle exec rake
```

또는 `.ruby-version` 파일을 리포지토리 루트에 체크인하면 `setup-ruby`가 해당 파일에 정의된 버전을 사용합니다.

## 여러 버전의 Ruby로 테스트하기

매트릭스 전략을 추가해 둘 이상의 Ruby 버전으로 워크플로를 실행할 수 있습니다. 예를 들어 버전 3.1, 3.0, 2.7의 최신 패치 릴리스에 대해 코드를 테스트할 수 있습니다.

```yaml
strategy:
  matrix:
    ruby-version: ['3.1', '3.0', '2.7']
```

`ruby-version` 배열에 지정된 각 Ruby 버전은 동일한 단계를 실행하는 작업을 만듭니다. `${{ matrix.ruby-version }}` 컨텍스트는 현재 작업의 버전에 접근하는 데 사용됩니다. 매트릭스 전략과 컨텍스트에 대한 자세한 내용은 [GitHub Actions 워크플로 구문](../../reference/workflows-and-actions/workflow-syntax.md)과 [컨텍스트 레퍼런스](../../reference/workflows-and-actions/contexts.md)를 참고하세요.

매트릭스 전략을 적용해 업데이트한 전체 워크플로는 다음과 같습니다.

```yaml
# This workflow uses actions that are not certified by GitHub.
# They are provided by a third-party and are governed by
# separate terms of service, privacy policy, and support
# documentation.

# GitHub recommends pinning actions to a commit SHA.
# To get a newer version, you will need to update the SHA.
# You can also reference a tag or branch, but the action may change without warning.

name: Ruby CI

on:
  push:
    branches: [ main ]
  pull_request:
    branches: [ main ]

jobs:
  test:

    runs-on: ubuntu-latest

    strategy:
      matrix:
        ruby-version: ['3.1', '3.0', '2.7']

    steps:
      - uses: actions/checkout@v6
      - name: Set up Ruby ${{ matrix.ruby-version }}
        uses: ruby/setup-ruby@ec02537da5712d66d4d50a0f33b7eb52773b5ed1
        with:
          ruby-version: ${{ matrix.ruby-version }}
      - name: Install dependencies
        run: bundle install
      - name: Run tests
        run: bundle exec rake
```

## Bundler로 종속성 설치하기

`setup-ruby` 액션은 bundler를 자동으로 설치합니다. 버전은 `gemfile.lock` 파일에 따라 결정됩니다. 잠금 파일에 버전이 없으면 호환되는 최신 버전이 설치됩니다.

```yaml
# This workflow uses actions that are not certified by GitHub.
# They are provided by a third-party and are governed by
# separate terms of service, privacy policy, and support
# documentation.
steps:
- uses: actions/checkout@v6
- uses: ruby/setup-ruby@ec02537da5712d66d4d50a0f33b7eb52773b5ed1
  with:
    ruby-version: '3.1'
- run: bundle install
```

### 종속성 캐싱하기

`setup-ruby` 액션은 실행 간의 gem 캐싱을 자동으로 처리하는 방법을 제공합니다.

캐싱을 활성화하려면 다음을 설정하세요.

```yaml
# This workflow uses actions that are not certified by GitHub.
# They are provided by a third-party and are governed by
# separate terms of service, privacy policy, and support
# documentation.
steps:
- uses: ruby/setup-ruby@ec02537da5712d66d4d50a0f33b7eb52773b5ed1
  with:
    bundler-cache: true
```

이렇게 하면 gem을 `vendor/cache`에 설치하도록 bundler가 구성됩니다. 워크플로가 성공적으로 실행될 때마다 GitHub Actions가 이 폴더를 캐시하고 이후 워크플로 실행에서 다시 다운로드합니다. `gemfile.lock`의 해시와 Ruby 버전이 캐시 키로 사용됩니다. 새 gem을 설치하거나 버전을 변경하면 캐시가 무효화되고 bundler가 새로 설치합니다.

**setup-ruby 없이 캐싱하기**

캐싱을 더 세밀하게 제어하려면 `actions/cache` 액션을 직접 사용할 수 있습니다. 자세한 내용은 [종속성 캐싱 레퍼런스](../../reference/workflows-and-actions/dependency-caching.md)를 참고하세요.

```yaml
steps:
- uses: actions/cache@v4
  with:
    path: vendor/bundle
    key: ${{ runner.os }}-gems-${{ hashFiles('**/Gemfile.lock') }}
    restore-keys: |
      ${{ runner.os }}-gems-
- name: Bundle install
  run: |
    bundle config path vendor/bundle
    bundle install --jobs 4 --retry 3
```

매트릭스 빌드를 사용하는 경우 캐시 키에 매트릭스 변수를 포함하는 것이 좋습니다. 예를 들어 서로 다른 ruby 버전(`matrix.ruby-version`)과 서로 다른 운영 체제(`matrix.os`)에 대한 매트릭스 전략이 있는 경우 워크플로 단계는 다음과 같을 수 있습니다.

```yaml
steps:
- uses: actions/cache@v4
  with:
    path: vendor/bundle
    key: bundle-use-ruby-${{ matrix.os }}-${{ matrix.ruby-version }}-${{ hashFiles('**/Gemfile.lock') }}
    restore-keys: |
      bundle-use-ruby-${{ matrix.os }}-${{ matrix.ruby-version }}-
- name: Bundle install
  run: |
    bundle config path vendor/bundle
    bundle install --jobs 4 --retry 3
```

## 매트릭스로 코드 테스트하기

다음 예제 매트릭스는 Ubuntu와 macOS에서 MRI, JRuby, TruffleRuby의 모든 안정 릴리스와 헤드 버전을 테스트합니다.

```yaml
# This workflow uses actions that are not certified by GitHub.
# They are provided by a third-party and are governed by
# separate terms of service, privacy policy, and support
# documentation.

# GitHub recommends pinning actions to a commit SHA.
# To get a newer version, you will need to update the SHA.
# You can also reference a tag or branch, but the action may change without warning.

name: Matrix Testing

on:
  push:
    branches: [ main ]
  pull_request:
    branches: [ main ]

jobs:
  test:
    runs-on: ${{ matrix.os }}-latest
    strategy:
      fail-fast: false
      matrix:
        os: [ubuntu, macos]
        ruby: [2.5, 2.6, 2.7, head, debug, jruby, jruby-head, truffleruby, truffleruby-head]
    continue-on-error: ${{ endsWith(matrix.ruby, 'head') || matrix.ruby == 'debug' }}
    steps:
      - uses: actions/checkout@v6
      - uses: ruby/setup-ruby@ec02537da5712d66d4d50a0f33b7eb52773b5ed1
        with:
          ruby-version: ${{ matrix.ruby }}
      - run: bundle install
      - run: bundle exec rake
```

## 코드 린트하기

다음 예는 `rubocop`을 설치하고 이를 사용해 모든 파일을 린트합니다. 자세한 내용은 [RuboCop](https://github.com/rubocop-hq/rubocop)을 참고하세요. [Rubocop을 구성](https://docs.rubocop.org/rubocop/configuration.html)해 구체적인 린트 규칙을 정할 수 있습니다.

```yaml
# This workflow uses actions that are not certified by GitHub.
# They are provided by a third-party and are governed by
# separate terms of service, privacy policy, and support
# documentation.

# GitHub recommends pinning actions to a commit SHA.
# To get a newer version, you will need to update the SHA.
# You can also reference a tag or branch, but the action may change without warning.

name: Linting

on: [push]

jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v6
      - uses: ruby/setup-ruby@ec02537da5712d66d4d50a0f33b7eb52773b5ed1
        with:
          ruby-version: '2.6'
      - run: bundle install
      - name: Rubocop
        run: rubocop -f github
```

`-f github`를 지정하면 RuboCop 출력이 GitHub의 주석 형식으로 표시됩니다. 모든 린트 오류는 해당 오류를 도입한 풀 리퀘스트의 **Files changed** 탭에 인라인으로 표시됩니다.

## Gem 게시하기

CI 테스트가 통과하면 Ruby 패키지를 원하는 패키지 레지스트리에 게시하도록 워크플로를 구성할 수 있습니다.

리포지토리 시크릿을 사용해 패키지를 게시하는 데 필요한 액세스 토큰이나 자격 증명을 저장할 수 있습니다. 다음 예는 패키지를 만들어 `GitHub Package Registry`와 `RubyGems`에 게시합니다.

```yaml
# This workflow uses actions that are not certified by GitHub.
# They are provided by a third-party and are governed by
# separate terms of service, privacy policy, and support
# documentation.

# GitHub recommends pinning actions to a commit SHA.
# To get a newer version, you will need to update the SHA.
# You can also reference a tag or branch, but the action may change without warning.

name: Ruby Gem

on:
  # Manually publish
  workflow_dispatch:
  # Alternatively, publish whenever changes are merged to the `main` branch.
  push:
    branches: [ main ]
  pull_request:
    branches: [ main ]

jobs:
  build:
    name: Build + Publish
    runs-on: ubuntu-latest
    permissions:
      packages: write
      contents: read

    steps:
      - uses: actions/checkout@v6
      - name: Set up Ruby 2.6
        uses: ruby/setup-ruby@ec02537da5712d66d4d50a0f33b7eb52773b5ed1
        with:
          ruby-version: '2.6'
      - run: bundle install

      - name: Publish to GPR
        run: |
          mkdir -p $HOME/.gem
          touch $HOME/.gem/credentials
          chmod 0600 $HOME/.gem/credentials
          printf -- "---\n:github: ${GEM_HOST_API_KEY}\n" > $HOME/.gem/credentials
          gem build *.gemspec
          gem push --KEY github --host https://rubygems.pkg.github.com/${OWNER} *.gem
        env:
          GEM_HOST_API_KEY: "Bearer ${{secrets.GITHUB_TOKEN}}"
          OWNER: ${{ github.repository_owner }}

      - name: Publish to RubyGems
        run: |
          mkdir -p $HOME/.gem
          touch $HOME/.gem/credentials
          chmod 0600 $HOME/.gem/credentials
          printf -- "---\n:rubygems_api_key: ${GEM_HOST_API_KEY}\n" > $HOME/.gem/credentials
          gem build *.gemspec
          gem push *.gem
        env:
          GEM_HOST_API_KEY: "${{secrets.RUBYGEMS_AUTH_TOKEN}}"
```
