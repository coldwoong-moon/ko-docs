<!-- 원문: https://grafana.com/docs/grafana/latest/ai-tools/grafana-cli/grafanactl/ | Grafana 13.4.1 | 라이선스: AGPL-3.0 | 번역 상태: 완료 -->

# `grafanactl` CLI 설치 및 설정하기

!!! caution

    `grafanactl`은 사용 중단될 예정이며, 그동안 배운 점과 경험을 모두 새롭고 개선된 CLI 도구인 [`gcx`](https://grafana.com/docs/grafana/latest/ai-tools/grafana-cli/gcx/)에 반영하고 있습니다. GitHub의 `grafanactl` 저장소는 보관 처리될 예정입니다. 현재 상태는 [저장소](https://github.com/grafana/grafanactl)에서 확인하세요.

    `grafanactl`에서 `gcx`로 마이그레이션하려면 `grafanactl`을 `gcx`로 검색하여 바꾸세요. `grafanactl resources serve`는 대신 `gcx dev serve`를 사용하세요.

`grafanactl` 명령줄 도구를 사용하면 터미널에서 Grafana REST API를 통해 인증하고, 여러 환경을 관리하고, 관리 작업을 수행할 수 있습니다. Grafana OSS, Enterprise, Cloud에서 사용할 수 있습니다.

## Grafana CLI `grafanactl` 설치하기

지원되는 다음 방법 중 하나를 사용하여 프로젝트를 설치할 수 있습니다.

### 1. 미리 빌드된 바이너리 다운로드하기

[릴리스 페이지](https://github.com/grafana/grafanactl/releases)에서 사용 중인 플랫폼에 맞는 최신 바이너리를 다운로드합니다.

다양한 운영 체제와 아키텍처용으로 미리 빌드된 바이너리가 제공됩니다. 최신 릴리스 페이지를 방문하여 Assets 섹션까지 아래로 스크롤하세요.

바이너리를 설치하려면 아래 안내를 따르세요.

1. 원하는 운영 체제와 아키텍처용 압축 파일을 다운로드합니다
1. 압축 파일을 풉니다
1. 실행 파일을 원하는 디렉터리로 옮깁니다
1. 이 디렉터리가 PATH 환경 변수에 포함되어 있는지 확인합니다
1. 파일에 실행 권한이 있는지 확인합니다

### 2. 소스에서 빌드하기

소스에서 `grafanactl`을 빌드하려면 다음이 필요합니다.

- `git` 설치
- `go` v1.24 이상 설치

```bash
go install github.com/grafana/grafanactl/cmd/grafanactl@latest
```

## `grafanactl` 설정하기

`grafanactl`은 환경 변수를 사용하거나 설정 파일을 통하는 두 가지 방법으로 설정할 수 있습니다.

- **환경 변수**는 CI 환경에 적합하며 단일 컨텍스트를 지원합니다. 지원되는 환경 변수의 전체 목록은 [레퍼런스 문서](https://github.com/grafana/grafanactl/blob/main/docs/reference/environment-variables/index.md#environment-variables-reference)에 있습니다.
- **설정 파일**은 여러 컨텍스트를 관리할 수 있으므로 서로 다른 Grafana 인스턴스를 더 쉽게 전환할 수 있습니다.

!!! note

    설정 항목은 구성에 따라 달라질 수 있습니다. 예를 들어 자체 관리형 Grafana에는 `org-id`를 사용하지만, Grafana Cloud에는 `stack-id`를 사용합니다.

### 환경 변수로 Grafana CLI 설정하기

Grafana CLI는 인증 자격 증명이 필요한 REST API를 통해 Grafana와 통신합니다.

최소한 Grafana 인스턴스의 URL과 조직 ID를 설정합니다.

```bash
GRAFANA_SERVER='http://localhost:3000' GRAFANA_ORG_ID='1' grafanactl config check
```

인증 방법에 따라 다음도 설정해야 할 수 있습니다.

- [Grafana 서비스 계정](../../../administration/service-accounts/index.md)의 [토큰](https://github.com/grafana/grafanactl/blob/main/docs/reference/environment-variables/index.md#grafana_token)(권장)
- 기본 인증을 위한 [사용자 이름](https://github.com/grafana/grafanactl/blob/main/docs/reference/environment-variables/index.md#grafana_user)과 [비밀번호](https://github.com/grafana/grafanactl/blob/main/docs/reference/environment-variables/index.md#grafana_password)

설정을 유지하려면 [컨텍스트를 만드는 것](#use-configuration-contexts)을 고려하세요.

#### 설정 컨텍스트 사용하기

컨텍스트를 사용하면 여러 Grafana 인스턴스를 쉽게 전환할 수 있습니다.

기본적으로 CLI는 `default`라는 컨텍스트를 사용합니다. 이 컨텍스트를 설정하려면 다음을 사용합니다.

```bash
grafanactl config set contexts.default.grafana.server http://localhost:3000
grafanactl config set contexts.default.grafana.org-id 1
```

서비스 계정 토큰으로 인증합니다.

```bash
grafanactl config set contexts.default.grafana.token service-account-token
```

또는 기본 인증을 사용합니다.

```bash
grafanactl config set contexts.default.grafana.user admin
grafanactl config set contexts.default.grafana.password admin
```

같은 방법으로 추가 컨텍스트를 정의할 수 있습니다.

```bash
grafanactl config set contexts.staging.grafana.server https://staging.grafana.example
grafanactl config set contexts.staging.grafana.org-id 1
```

!!! note

    이 예시에서 `default`와 `staging`은 컨텍스트의 이름입니다.

### 설정 파일로 Grafana CLI 설정하기

Grafana CLI는 설정을 YAML 파일에 저장합니다. CLI는 다음 순서로 설정 파일의 위치를 결정합니다.

1. `--config` 플래그가 제공되면 지정된 파일을 사용합니다.
2. `$XDG_CONFIG_HOME`이 설정되어 있으면 다음을 사용합니다.
    `$XDG_CONFIG_HOME/grafanactl/config.yaml`
3. `$HOME`이 설정되어 있으면 다음을 사용합니다.
    `$HOME/.config/grafanactl/config.yaml`
4. `$XDG_CONFIG_DIRS`가 설정되어 있으면 다음을 사용합니다.
    `$XDG_CONFIG_DIRS/grafanactl/config.yaml`

!!! note

    현재 사용 중인 설정 파일을 표시하려면 `grafanactl config check`를 사용합니다.

## 유용한 명령

현재 설정을 확인합니다.

```bash
grafanactl config check
```

!!! note

    이 명령은 설정 문제를 해결하는 데 유용합니다.

사용 가능한 모든 컨텍스트를 나열합니다.

```bash
grafanactl config list-contexts
```

특정 컨텍스트로 전환합니다.

```bash
grafanactl config use-context staging
```

전체 설정을 확인합니다.

```bash
grafanactl config view
```
