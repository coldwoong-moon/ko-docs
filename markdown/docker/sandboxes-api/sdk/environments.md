<!-- 원문: https://docs.docker.com/sandboxes-api/sdk/environments/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 키트와 환경

키트는 이미지, 시작 명령, 필요한 자격 증명이나 볼륨을 포함해 샌드박스에서 실행되는 내용을 정의합니다. 워크로드 키트는 기본 환경을 제공합니다. 추가 도구나 설정이 필요하면 믹스인(mixin)을 추가하세요. 키트를 지정하지 않으면 샌드박스는 배포의 기본 셸 환경으로 시작합니다.

## 구성 조합 미리 보기

샌드박스를 만들기 전에 키트를 확인(resolve)해 키트들이 함께 선언하는 내용을 살펴보세요. 이 예제는 Claude 워크로드 키트와 GitHub CLI 믹스인을 결합하고, 그 결과로 나온 기능과 경고를 출력합니다.

=== "Go"

    ```go
    spec := sandbox.NewSpec(
        sandbox.WithSpecKit("sbx/claude"),
        sandbox.WithSpecKit("sbx/github-cli"),
    )
    preview, err := client.Kits.Resolve(ctx, spec)
    if err != nil {
        return err
    }
    fmt.Println(preview.Capabilities, preview.Warnings)
    ```

    같은 키트를 사용하려면 `client.Sandboxes.Create(ctx, spec)`를 호출합니다. 키트 인수는 `WithSpecKitArgs`로 설정합니다.

=== "TypeScript"

    ```typescript
    const spec = { kits: ["sbx/claude", "sbx/github-cli"] };
    const preview = await client.kits.resolve(spec);
    console.log(preview.capabilities, preview.warnings);
    ```

    같은 키트를 사용하려면 `await client.sandboxes.create(spec)`를 호출합니다. 인수를 전달하려면 키트 문자열을 `ref`와 `args` 속성이 있는 객체로 바꿉니다.

자격 증명은 [시크릿](secrets.md)을 통해 제공하세요.

## 에이전트 실행하기

에이전트 키트는 세션을 시작하고 재개하는 명령을 선언할 수 있습니다. 에이전트의 명령줄 플래그를 몰라도 프롬프트를 보낼 수 있습니다.

`sbx/claude` 같은 에이전트 키트를 사용하는 실행 중인 샌드박스에서 시작합니다. 에이전트가 모델에 접근하는 데 필요한 [자격 증명](secrets.md)을 갖추고 있는지 확인하세요. 이 예제는 에이전트에 샌드박스를 살펴보도록 요청하고 응답을 출력합니다.

=== "Go"

    ```go
    commands, err := box.KitCommands(ctx)
    if err != nil {
        return err
    }
    cmd := commands.Session.Prompt("Which version of Git is installed?")
    answer, err := cmd.Output(ctx)
    if err != nil {
        return err
    }
    fmt.Print(string(answer))
    ```

    대화로 돌아가려면 최신 세션에는 `commands.Session.Continue()`를, 특정 세션에는 `commands.Session.Resume(sessionID)`를 사용합니다. 사용 가능한 ID는 `commands.Session.List(ctx)`로 가져옵니다. 명령을 실행하고 응답을 읽으려면 `Continue`나 `Resume`이 반환한 [명령](processes.md)에서 `Output(ctx)`를 호출하세요.

    사용할 수 있는 명령은 키트에 따라 결정됩니다. 키트가 선언하지 않은 명령을 실행하면 `sandbox.ErrNotDeclared`와 일치하는 오류가 반환됩니다.

=== "TypeScript"

    ```typescript
    const commands = await sandbox.kitCommands();
    const command = commands.session.prompt("Which version of Git is installed?");
    process.stdout.write(await command.output());
    ```

    `await commands.session.list()`를 사용해 세션 ID 목록을 표시합니다. 최신 세션에는 `commands.session.continue()`를, 특정 세션에는 `commands.session.resume(sessionId)`를 호출합니다. 명령을 실행하고 응답을 읽으려면 반환된 명령에서 `await command.output()`을 호출하세요.

    키트가 명령을 선언하지 않으면 SDK에서 `NotDeclaredError`가 발생합니다.

## 환경과 컴퓨팅 선택하기

| 목적 | Go 옵션 | TypeScript 생성 옵션 |
| --- | --- | --- |
| 워크로드 구성 전달 | `WithSpecEnvironment` | `environment` |
| 컴퓨팅 선택 | `WithSpecSize`, 또는 `WithSpecCPUs`와 `WithSpecMemoryMiB` | `size`, 또는 `resources.cpus`와 `resources.memoryMib` |
| Cloud 샌드박스 수명 설정 | `WithSpecTimeout` | `timeoutSeconds` |
| Cloud 기한이 되면 일어날 일 선택 | `WithSpecOnTimeout` | `onTimeout` |
| [Cloud의 레이블](lifecycle.md#ids-names-and-labels) 추가 | `WithSpecLabels` | `labels` |

Cloud에서 사전 설정은 CPU와 메모리를 모두 설정합니다. 사전 설정을 사용할 때는 개별 CPU 및 메모리 요청을 생략하세요. 사용할 수 있는 크기는 계정에 따라 다릅니다.

=== "Go"

    `sandbox.SizeMicro`부터 `sandbox.SizeXXL`까지의 사전 설정 중에서 선택합니다. 예를 들어 `sandbox.WithSpecSize(sandbox.SizeSmall)`은 CPU 2개와 메모리 4GiB를 할당합니다.

=== "TypeScript"

    `@docker/sandbox-sdk`에서 `Size`를 임포트합니다. `Size.micro`부터 `Size.xxl`까지의 사전 설정 중에서 선택합니다. 예를 들어 `await client.sandboxes.create({ size: Size.small })`은 CPU 2개와 메모리 4GiB를 할당합니다.

## 기한이 되면 일어날 일 선택하기

타임아웃과 동작을 함께 설정해 Cloud 샌드박스가 실행되는 시간과, 중지, 다시 시작, 삭제 중 어떤 처리를 할지 제어합니다. 기본값과 예제는 [타임아웃 설정하기](lifecycle.md#set-a-timeout)를 참고하세요.
