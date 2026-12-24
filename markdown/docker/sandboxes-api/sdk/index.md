<!-- 원문: https://docs.docker.com/sandboxes-api/sdk/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# Docker Sandboxes SDK

Go 또는 TypeScript SDK를 사용해 로컬이나 Docker Cloud에서 명령을 실행하고 샌드박스를 관리합니다. 로컬에서 시험해 보려면 [첫 명령을 실행](get-started.md)하세요.

<span id="install-the-go-sdk"></span>

## SDK 설치하기

=== "Go"

    SDK에는 Go 1.27.0 이상이 필요합니다. 모듈 디렉터리에서 다음 명령을 실행하세요.

    ```console
    $ go get github.com/docker/sandbox-sdk/go
    ```

    [Go SDK README](https://github.com/docker/sandbox-sdk/tree/main/go#readme)와 [Go 예제 프로그램](https://github.com/docker/sandbox-sdk-samples)을 참고하세요.

=== "TypeScript"

    [TypeScript SDK](https://www.npmjs.com/package/@docker/sandbox-sdk)는 Node.js 20 이상이 필요하며 ES 모듈을 사용합니다. 프로젝트 디렉터리에서 다음 명령을 실행하세요.

    ```console
    $ npm install @docker/sandbox-sdk
    ```

## 예제 사용하기

[빠른 시작](get-started.md)은 완전한 프로그램입니다. 다른 예제는 `client`라는 이름의 [로컬 또는 Cloud 클라이언트](../connect.md)가 있다고 가정합니다. 샌드박스 ID가 있으면 같은 클라이언트를 사용해 샌드박스에 대한 핸들을 가져오세요.

=== "Go"

    `github.com/docker/sandbox-sdk/go`를 `sandbox`로 임포트하고 `context.Background()` 같은 컨텍스트를 `ctx`로 전달하세요.

    ```go
    box, err := client.Sandboxes.Get(ctx, id)
    if err != nil {
        return err
    }
    ```

=== "TypeScript"

    ```typescript
    const sandbox = await client.sandboxes.get(sandboxId);
    ```

## SDK 주제

- [샌드박스 생성, 찾기, 중지, 삭제하기](lifecycle.md)
- [키트 선택, 에이전트 실행, 컴퓨팅 리소스 설정하기](environments.md)
- [명령 실행 및 출력 수집하기](processes.md)
- [볼륨과 로컬 디렉터리 마운트하기](volumes.md)
- [TCP 포트 게시하기](connectivity.md)
- [시크릿 관리하기](secrets.md)
- [배포 기능 확인 및 작업 대기하기](operations.md)
- [SDK 오류 문제 해결하기](../troubleshooting.md)

파일 전송, 스냅샷, 스케줄링은 [HTTP API 레퍼런스](https://docs.docker.com/reference/api/sandboxes/latest/)를 참고하세요.
