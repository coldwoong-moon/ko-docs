<!-- 원문: https://docs.docker.com/sandboxes-api/connect/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# Sandboxes API와 SDK 설정하기

## 로컬

[`sbx` v0.56.0 이상](../sandboxes-cli/install.md)을 설치하고 `sbx login`으로 로그인합니다. 데몬은 로컬 API 요청에 이 로그인을 사용합니다.

로컬 API로 파일이나 tar 아카이브를 전송하려면 [`sbx` 나이틀리 빌드](https://github.com/docker/sbx-releases#nightly-releases)를 설치하세요. `sbx` v0.56.0의 로컬 데몬은 이러한 작업을 지원하지 않습니다.

로컬 API를 사용하려면 데몬에서 실험적 런타임을 활성화합니다.

!!! important "Important"

    `feature.runtime-backend`를 활성화하고 데몬을 다시 시작하면 CLI로 시작하는 샌드박스를 포함해 모든 새 로컬 샌드박스가 실험적 런타임을 사용합니다. `sbx`를 업데이트하면 해당 샌드박스가 작동하지 않을 수 있습니다.

```bash
sbx settings set platform.allowExperimentalFeatures true
sbx settings set feature.runtime-backend true
```

빌드에 별도의 `feature.public-api` 플래그가 있으면 `sbx settings set feature.public-api true`도 실행하세요.

데몬을 다시 시작하면 실행 중인 샌드박스가 중단될 수 있습니다. 작업을 저장한 다음 데몬을 다시 시작하고 상태를 확인하세요.

```bash
sbx daemon restart
sbx daemon status
```

=== "Go"

    `sandbox.CreateSandbox`는 기본적으로 로컬 데몬에 연결합니다. 샌드박스 목록을 표시하거나 다른 리소스를 관리하려면 로컬 클라이언트를 만드세요.

    ```go
    client, err := sandbox.NewLocalClient()
    ```

    Go 클라이언트를 다른 데몬에 연결하려면 그 데몬의 소켓 경로를 `sandbox.WithLocalSocketPath`에 전달합니다. 경로는 `sbx daemon status`에서 확인합니다.

=== "TypeScript"

    로컬 데몬에 연결하는 클라이언트를 만듭니다.

    ```typescript
    import { Client } from "@docker/sandbox-sdk";

    const client = Client.local();
    ```

    다른 데몬을 사용하려면 `Client.local({ socketPath })`에 `sbx daemon status`에서 확인한 소켓 경로를 전달합니다.

[REST API 빠른 시작](http-api/get-started.md#run-a-command-locally)은 macOS, Linux, Windows에서 로컬 데몬에 요청을 보내는 방법을 보여줍니다.

### 일반 CLI 사용으로 돌아가기

로컬 API나 SDK 사용을 마치면 일상적인 CLI 사용을 위해 플래그를 끄는 것이 좋습니다. 데몬을 다시 시작하기 전에 작업을 저장하세요.

```bash
sbx settings set feature.runtime-backend false
sbx daemon restart
```

## Cloud

[Cloud 인증](authentication.md)을 따라 Go 또는 TypeScript로 Cloud 클라이언트를 설정하세요. 같은 가이드에서 HTTP 요청용 bearer 토큰도 다룹니다. 빠른 시작에서 클라이언트를 사용하려면 [Cloud에 연결하기](sdk/get-started.md#connect-to-cloud)를 참고하세요.

## 지원 여부 확인하기

로컬과 Cloud의 지원 여부를 비교하려면 [기능 지원 여부](cloud-vs-local.md)를 참고하세요. 대상과 데몬 버전이 지원하는 동작은 [배포 기능](sdk/operations.md#check-what-your-deployment-serves)을 확인하세요.
