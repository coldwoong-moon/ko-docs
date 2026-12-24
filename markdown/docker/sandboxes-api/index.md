<!-- 원문: https://docs.docker.com/sandboxes-api/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# Docker Sandboxes SDK

Go SDK, TypeScript SDK 또는 REST API를 사용해 애플리케이션에서 격리된 샌드박스를 만들고 관리합니다. 에이전트, 도구, 작업을 자신의 컴퓨터나 Docker Cloud Sandboxes에서 실행할 수 있습니다.

=== "Go"

    ```go
    package main

    import (
        "context"
        "fmt"

        sandbox "github.com/docker/sandbox-sdk/go"
    )

    func main() {
        ctx := context.Background()

        box, _ := sandbox.CreateSandbox(ctx)
        defer box.Delete(ctx)

        out, _ := box.Command("echo", "hello world").CombinedOutput(ctx)
        fmt.Println(string(out))
    }
    ```

=== "TypeScript"

    ```typescript
    import { Client } from "@docker/sandbox-sdk";

    const client = Client.local();

    await using sandbox = await client.sandboxes.create();

    const { stdout } = await sandbox.execFile("echo", ["hello world"]);
    process.stdout.write(stdout);
    ```

각 예제는 로컬 샌드박스를 시작하고, `echo`를 실행하고, 명령이 반환한 내용을 출력합니다. 종료할 때 샌드박스를 삭제합니다.

- [SDK 시작하기](sdk/get-started.md): Go 또는 TypeScript SDK를 설치하고 로컬 샌드박스에서 첫 명령을 실행합니다.
- [REST API 시작하기](http-api/get-started.md): REST API로 샌드박스를 만들고, 명령을 실행하고, 정리합니다.

문제는 [Docker Sandboxes SDK 이슈 트래커](https://github.com/docker/sandbox-sdk/issues)에 보고하세요.

!!! note "Note"

    이 API는 실험적입니다. 기능, 인터페이스, 동작이 변경될 수 있습니다.
