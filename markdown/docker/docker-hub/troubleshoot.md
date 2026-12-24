<!-- 원문: https://docs.docker.com/docker-hub/troubleshoot/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# Docker Hub 문제 해결하기

Docker Hub에 문제가 발생하면 다음 해결 방법을 참고하세요.

## You have reached your pull rate limit(429 응답 코드)

### 오류 메시지

이 문제가 발생하면 Docker CLI나 Docker Engine 로그에 다음 오류 메시지가 표시됩니다.

```text
You have reached your pull rate limit. You may increase the limit by authenticating and upgrading: https://www.docker.com/increase-rate-limits
```

### 가능한 원인

- 인증된 Docker Personal 사용자로서 풀 속도 제한에 도달했습니다.
- 인증되지 않은 사용자로서 IPv4 주소나 IPv6 /64 서브넷을 기준으로 풀 속도 제한에 도달했습니다.

### 해결 방법

다음 해결 방법 가운데 하나를 사용할 수 있습니다.

- Docker 계정으로 [인증](usage/pulls.md#authentication)하거나 계정을 [업그레이드](https://docs.docker.com/subscription-billing/manage/plans/#upgrade-plans)합니다.
- [풀 속도 제한을 확인](usage/pulls.md#view-hourly-pull-rate-and-limit)하고, 풀 속도 제한이 줄어들 때까지 기다린 다음 다시 시도합니다.

## Too many requests(429 응답 코드)

### 오류 메시지

이 문제가 발생하면 Docker CLI나 Docker Engine 로그에 다음 오류 메시지가 표시됩니다.

```text
Too Many Requests
```

### 가능한 원인

- [남용 속도 제한](usage/index.md#abuse-rate-limit)에 도달했습니다.

### 해결 방법

1. Docker Hub에 접근하는 고장 난 CI/CD 파이프라인이 있는지 확인하고 수정합니다.
2. 분당 수천 개의 요청을 다시 보내지 않도록 자동화된 스크립트에 백오프를 적용한 재시도 방법을 구현합니다.

## 500 응답 코드

### 오류 메시지

이 문제가 발생하면 Docker CLI나 Docker Engine 로그에 일반적으로 다음 오류 메시지가 표시됩니다.

```text
Unexpected status code 500
```

### 가능한 원인

- 일시적인 Docker Hub 서비스 문제가 있습니다.

### 해결 방법

1. [Docker 시스템 상태 페이지](https://www.dockerstatus.com/)를 보고 모든 서비스가 정상 작동 중인지 확인합니다.
2. Docker Hub에 다시 접근해 봅니다. 일시적인 문제일 수 있습니다.
3. [Docker 지원팀에 문의](https://www.docker.com/support/)해 문제를 보고합니다.
