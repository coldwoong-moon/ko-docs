<!-- 원문: https://docs.github.com/en/actions/reference/github-actions-importer/supplemental-arguments-and-settings | GitHub Actions  | 라이선스: CC BY 4.0 | 번역 상태: 완료 -->

# 보조 인수와 설정

GitHub Actions Importer에는 요구 사항에 맞게 마이그레이션 프로세스를 조정할 수 있는 여러 보조 인수와 설정이 있습니다.

이 문서에서는 선택적 매개변수, 경로 인수, 네트워크 설정 등 GitHub Actions Importer의 보조 인수와 설정을 구성하기 위한 일반적인 정보를 제공합니다.

## 선택적 매개변수

GitHub Actions Importer에는 마이그레이션 프로세스를 사용자 지정하는 데 사용할 수 있는 여러 선택적 매개변수가 있습니다.

### 허용되는 액션 제한하기

다음 옵션을 사용해 변환된 워크플로에서 허용되는 액션을 제한할 수 있습니다. 이러한 옵션을 함께 사용하면 허용되는 액션 목록이 확장됩니다. 이러한 옵션을 하나도 제공하지 않으면 모든 액션이 허용됩니다.

- `--allowed-actions`는 변환된 워크플로에서 허용할 액션 목록을 지정합니다. 와일드카드가 지원됩니다. 제공된 액션 이외의 다른 액션은 허용되지 않습니다.

    예를 들면 다음과 같습니다.

    ```shell
    --allowed-actions actions/checkout@v6 actions/upload-artifact@* my-org/*
    ```

    모든 액션을 허용하지 않으려면 빈 목록을 제공하면 됩니다. 예: `--allowed-actions=`.

- `--allow-verified-actions`는 확인된 작성자의 모든 액션을 허용하도록 지정합니다.

- `--allow-github-created-actions`는 `github` 또는 `actions` 조직에서 게시한 액션을 허용하도록 지정합니다.

    예를 들어 이러한 액션에는 `github/super-linter`와 `actions/checkout`이 포함됩니다.

    이 옵션은 `--allowed-actions actions/* github/*`와 같습니다.

### 인증에 자격 증명 파일 사용하기

`--credentials-file` 매개변수는 GitHub Actions Importer가 인증할 수 있는 여러 서버의 자격 증명이 포함된 파일의 경로를 지정합니다. 이는 빌드 스크립트(예: `.travis.yml` 또는 `jenkinsfile`)가 여러 GitHub Enterprise Server 인스턴스에 저장되어 있는 경우 유용합니다.

자격 증명 파일은 서버와 액세스 토큰 조합의 목록이 포함된 YAML 파일이어야 합니다. GitHub Actions Importer는 수행 중인 네트워크 요청과 가장 가깝게 일치하는 URL의 자격 증명을 사용합니다.

예를 들면 다음과 같습니다.

```yaml
- url: https://github.com
  access_token: ghp_mygeneraltoken
- url: https://github.com/specific_org/
  access_token: ghp_myorgspecifictoken
- url: https://jenkins.org
  access_token: abc123
  username: marty_mcfly
```

위의 자격 증명 파일의 경우 GitHub Actions Importer는 네트워크 요청이 `specific_org` 조직의 리포지토리에 대한 것이 *아닌 한* 액세스 토큰 `ghp_mygeneraltoken`을 사용해 `https://github.com`에 대한 모든 네트워크 요청을 인증합니다. 해당 조직의 리포지토리에 대한 요청인 경우에는 `ghp_myorgspecifictoken` 토큰을 대신 사용해 인증합니다.

#### 대체 소스 코드 공급자

GitHub Actions Importer는 GitHub가 아닌 리포지토리에서 소스 코드를 자동으로 가져올 수 있습니다. 자격 증명 파일은 `provider`, 공급자 URL, 소스 코드를 검색하는 데 필요한 자격 증명을 지정할 수 있습니다.

예를 들면 다음과 같습니다.

```yaml
- url: https://gitlab.com
  access_token: super_secret_token
  provider: gitlab
```

위의 예에서 GitHub Actions Importer는 토큰 `super_secret_token`을 사용해 `https://gitlab.com`에 호스팅된 모든 소스 코드를 검색합니다.

`provider`에 지원되는 값은 다음과 같습니다.

- `github`(기본값)
- `gitlab`
- `bitbucket_server`
- `azure_devops`

### 선택적 기능 제어하기

`--features` 옵션을 사용해 GitHub Actions Importer가 만드는 워크플로에서 사용되는 기능을 제한할 수 있습니다. 이는 이전 GitHub Enterprise Server 인스턴스로 마이그레이션할 때 워크플로에서 최신 GitHub Actions 구문을 제외하는 데 유용합니다. `--features` 옵션을 사용할 때는 마이그레이션할 GitHub Enterprise Server의 버전을 지정해야 합니다.

예를 들면 다음과 같습니다.

```shell
gh actions-importer dry-run ... --features ghes-3.3
```

`--features`에 지원되는 값은 다음과 같습니다.

- `all`(기본값)
- `ghes-latest`
- `ghes-<number>`, 여기서 `<number>`는 GitHub Enterprise Server의 버전이며 `3.0` 이상입니다. 예: `ghes-3.3`.

`list-features` 명령을 실행해 GitHub Actions Importer에서 사용할 수 있는 기능 플래그 목록을 볼 수 있습니다. 예를 들면 다음과 같습니다.

```shell
gh actions-importer list-features
```

다음과 비슷한 출력이 표시됩니다.

```shell
Available feature flags:

actions/cache (disabled):
        Control usage of actions/cache inside of workflows. Outputs a comment if not enabled.
        GitHub Enterprise Server >= ghes-3.5 required.

composite-actions (enabled):
        Minimizes resulting workflow complexity through the use of composite actions. See https://docs.github.com/en/actions/creating-actions/creating-a-composite-action for more information.
        GitHub Enterprise Server >= ghes-3.4 required.

reusable-workflows (disabled):
        Avoid duplication by re-using existing workflows. See https://docs.github.com/en/actions/using-workflows/reusing-workflows for more information.
        GitHub Enterprise Server >= ghes-3.4 required.

workflow-concurrency-option-allowed (enabled):
        Allows the use of the `concurrency` option in workflows. See https://docs.github.com/en/actions/reference/workflow-syntax-for-github-actions#concurrency for more information.
        GitHub Enterprise Server >= ghes-3.2 required.

Enable features by passing --enable-features feature-1 feature-2
Disable features by passing --disable-features feature-1 feature-2
```

기능 플래그를 전환하려면 다음 방법 중 하나를 사용할 수 있습니다.

- `gh actions-importer` 명령을 실행할 때 `--enable-features` 및 `--disable-features` 옵션을 사용합니다.
- 각 기능 플래그에 대한 환경 변수를 사용합니다.

`--enable-features` 및 `--disable-features` 옵션을 사용해 명령이 실행되는 동안 활성화하거나 비활성화할 특정 기능을 선택할 수 있습니다.
예를 들어 다음 명령은 `actions/cache`와 `composite-actions`의 사용을 비활성화합니다.

```shell
gh actions-importer dry-run ... --disable-features=composite-actions actions/cache
```

`configure --features` 명령을 사용해 기능 플래그를 대화형으로 구성하고 환경에 자동으로 쓸 수 있습니다.

```shell
$ gh actions-importer configure --features

✔ Which features would you like to configure?: actions/cache, reusable-workflows
✔ actions/cache (disabled): Enable
? reusable-workflows (disabled):
› Enable
  Disable
```

### 네트워크 응답 캐싱 비활성화하기

기본적으로 GitHub Actions Importer는 네트워크 부하를 줄이고 실행 시간을 단축하기 위해 네트워크 요청의 응답을 캐시합니다. `--no-http-cache` 옵션을 사용해 네트워크 캐시를 비활성화할 수 있습니다. 예를 들면 다음과 같습니다.

```shell
gh actions-importer forecast ... --no-http-cache
```

## 경로 인수

GitHub Actions Importer를 실행할 때 경로 인수는 컨테이너의 디스크를 기준으로 하므로 컨테이너의 호스트 머신을 기준으로 하는 절대 경로는 지원되지 않습니다. GitHub Actions Importer가 실행되면 컨테이너의 `/data` 디렉터리가 GitHub Actions Importer가 실행되는 디렉터리에 마운트됩니다.

예를 들어 다음 명령을 `/Users/mona` 디렉터리에서 사용하면 GitHub Actions Importer 감사 요약이 `/Users/mona/out` 디렉터리에 출력됩니다.

```shell
gh actions-importer audit --output-dir /data/out
```

## 프록시 사용하기

HTTP 프록시로 구성된 서버에 액세스하려면 프록시의 URL로 다음 환경 변수를 설정해야 합니다.

- `OCTOKIT_PROXY`: 모든 GitHub 서버용입니다.
- `HTTP_PROXY`(또는 `HTTPS_PROXY`): 기타 모든 서버용입니다.

예를 들면 다음과 같습니다.

```shell
export OCTOKIT_PROXY=https://proxy.example.com:8443
export HTTPS_PROXY=$OCTOKIT_PROXY
```

프록시에 인증이 필요한 경우 프록시 URL에 사용자 이름과 암호를 포함해야 합니다. 예: `https://username:password@proxy.url:port`.

## SSL 인증서 확인 비활성화하기

기본적으로 GitHub Actions Importer는 네트워크 요청을 할 때 SSL 인증서를 확인합니다. `--no-ssl-verify` 옵션으로 SSL 인증서 확인을 비활성화할 수 있습니다. 예를 들면 다음과 같습니다.

```shell
gh actions-importer audit --output-dir ./output --no-ssl-verify
```

## 법적 고지

일부 내용은 MIT 라이선스에 따라 https://github.com/github/gh-actions-importer/ 에서 가져와 수정했습니다.

```text
MIT License

Copyright (c) 2022 GitHub

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
```
