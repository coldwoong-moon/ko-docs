<!-- 원문: https://docs.docker.com/sandboxes-api/sdk/get-started/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# Sandboxes SDK 시작하기

로컬 샌드박스에서 `hello world`를 출력한 다음 샌드박스를 삭제합니다.

??? note "코딩 에이전트에 이 프롬프트를 제공해 설정을 확인하고 로컬 샌드박스에서 첫 명령을 실행하세요."

    Docker Sandboxes SDK를 사용해 로컬 Docker 샌드박스에서 첫 명령을 실행하도록 도와줘. Go와 TypeScript 중 무엇을 사용할지 나에게 물어봐.

    sbx v0.56.0 이상과 내가 사용하는 언어의 런타임이 있는지 확인해. 필요하면 로컬 설정 가이드를 사용해 설치나 로그인을 도와줘. 데몬 설정을 변경하거나 데몬을 다시 시작하기 전에는 나에게 물어봐.
    ../connect.md#local

    이 프로젝트가 내가 사용하는 언어의 SDK를 사용하는지 확인해. 프로젝트의 의존성을 변경하기 전에는 나에게 물어봐. 다음 설치 단계를 따라.
    index.md#install-the-sdk

    일회용 로컬 샌드박스를 만들어. echo "hello world"를 실행하고 출력을 표시해. 다음 예제를 따라.
    \#run-a-command-locally

    출력과 종료 상태를 나에게 보여준 다음, 네가 만든 샌드박스를 삭제해. 테스트 전체에서 로컬 데몬을 사용해.

## 로컬에서 명령 실행하기

`sbx` v0.56.0 이상으로 [로컬 데몬을 설정](../connect.md#local)합니다. 데몬은 Docker 로그인을 사용합니다.

=== "Go"

    빈 디렉터리에서 `go mod init hello-sandbox`를 실행하고 [Go SDK를 설치](index.md#install-the-sdk)합니다. 다음 프로그램을 `main.go`로 저장합니다.

    ```go
    package main

    import (
        "context"
        "fmt"

        sandbox "github.com/docker/sandbox-sdk/go"
    )

    func main() {
        ctx := context.Background()

        box, err := sandbox.CreateSandbox(ctx)
        if err != nil {
            panic(err)
        }
        defer box.Delete(ctx)

        output, err := box.Command("echo", "hello world").CombinedOutput(ctx)
        if err != nil {
            panic(err)
        }
        fmt.Print(string(output))
    }
    ```

    같은 디렉터리에서 `go run .`을 실행합니다. 프로그램은 `hello world`를 출력하고 `main`이 종료될 때 샌드박스를 삭제합니다.

=== "TypeScript"

    빈 디렉터리에서 ES 모듈 프로젝트를 만듭니다. SDK와, TypeScript를 실행할 `tsx`를 설치합니다.

    ```console
    $ npm init -y
    $ npm pkg set type=module
    $ npm install @docker/sandbox-sdk
    $ npm install --save-dev tsx
    ```

    다음 프로그램을 `main.ts`로 저장합니다.

    ```typescript
    import { Client } from "@docker/sandbox-sdk";

    const client = Client.local();

    await using sandbox = await client.sandboxes.create();

    const { stdout } = await sandbox.execFile("echo", ["hello world"]);
    process.stdout.write(stdout);
    ```

    `npx tsx main.ts`를 실행합니다. 프로그램은 `hello world`를 출력합니다. `await using`을 사용하면 명령에서 오류가 발생하더라도 `sandbox`가 범위를 벗어날 때 SDK가 샌드박스를 삭제합니다.

    사용하는 도구 체인이 `await using`을 지원하지 않으면 `const`로 샌드박스를 선언하고 `finally` 블록에서 `await sandbox.delete()`를 호출하세요.

## Cloud에 연결하기

호스트에서 이 예제를 Cloud로 실행하려면 [Cloud 클라이언트를 만드세요](../authentication.md#sdk).

=== "Go"

    `sandbox.CreateSandbox`보다 먼저 `sandbox.SetDefaultClient(client)`를 호출하세요.

    샌드박스 안에서 개발하고 있다면 [Sandboxes API 키트의 Go 예제](../authentication.md#access-the-cloud-api-from-a-sandbox)를 사용해 보세요. 이 예제는 호스트의 Docker 로그인을 사용합니다.

=== "TypeScript"

    `const client = Client.local();`을 Cloud 클라이언트 선언으로 바꾸세요. 샌드박스 생성, 명령, 정리 코드는 그대로 유지합니다.

다음으로 [백그라운드 출력을 수집](processes.md#start-a-job-and-collect-its-output)하거나 [볼륨을 마운트해 실행 간에 파일을 유지](volumes.md)하는 방법을 알아보세요.
