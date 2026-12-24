<!-- 원문: https://docs.docker.com/sandboxes-api/sdk/processes/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 프로세스와 출력

[실행 중인 샌드박스](lifecycle.md#create-and-find-a-sandbox)가 준비되면 출력이 언제 필요한지에 따라 명령 실행 방법을 선택하세요.

| 필요한 작업 | Go | TypeScript |
| --- | --- | --- |
| 명령이 끝나면 표준 출력 읽기 | `Cmd.Output` | `sandbox.execFile()` |
| 표준 출력과 표준 오류를 함께 캡처 | `Cmd.CombinedOutput` | `sandbox.command(...).combinedOutput()` |
| 명령이 실행되는 동안 출력 스트리밍 | `Cmd.Run`과 `Cmd.Stdout`, `Cmd.Stderr` | `command.run()` |
| 작업을 시작하고 나중에 출력 읽기 | `Cmd.Start`와 `Process.ReadOutput` | `command.start()`와 `job.readOutput()` |
| 작업 찾기 및 중지 | `Sandbox.Processes`와 `Process.Signal` | `sandbox.processes()`와 `job.signal()` |
| 실행 중인 작업 따라가기 | `Process.FollowOutput` | `job.followOutput()` |
| 대화형 터미널 사용 | `Cmd.Run`과 `WithProcessConsole`, 또는 `Process.AttachConsole` | `command.run({ console })` |

샌드박스가 중지되어 있으면 프로세스 목록을 표시하는 것만으로도 [샌드박스가 다시 시작](lifecycle.md#check-a-stopped-sandbox)될 수 있습니다.

## 짧은 명령 실행하기

=== "Go"

    `Output`은 명령이 끝날 때까지 기다린 후 표준 출력을 반환합니다.

    ```go
    out, err := box.Command("echo", "hello from the sandbox").Output(ctx)
    if err != nil {
        return err
    }
    fmt.Print(string(out))
    ```

    명령이 0이 아닌 상태로 종료되면 `Output`은 종료 코드와 캡처된 표준 오류가 담긴 `*sandbox.ExitError`를 반환합니다. 두 스트림을 하나의 바이트 슬라이스로 모으려면 [빠른 시작](get-started.md#run-a-command-locally)에서처럼 `CombinedOutput`을 사용하세요.

    `Output`, `CombinedOutput`, `Run`은 WebSocket 연결을 사용합니다. 프록시가 WebSocket을 차단한다면 `Start`와 `ReadOutput`을 사용해 HTTP로 명령을 실행하세요.

=== "TypeScript"

    셸 없이 프로그램을 실행하고 출력을 기다리려면 `execFile`을 사용합니다.

    ```typescript
    const { stdout } = await sandbox.execFile("echo", ["hello from the sandbox"]);
    process.stdout.write(stdout);
    ```

    0이 아닌 상태로 종료되면 `execFile`에서 `exitCode`와 캡처된 `stderr`가 담긴 `ProcessExitError`가 발생합니다. 0이 아닌 종료가 예상되는 결과라면 `sandbox.exec()`를 사용해 결과에서 `exitCode`, `stdout`, `stderr`를 가져오세요. 두 메서드 모두 WebSocket을 사용합니다. 프록시가 WebSocket을 차단한다면 HTTP로 동작하는 `start`와 `readOutput`을 사용하세요.

### 로컬 종료 코드 해석하기

명령을 시작하지 못하면 로컬 데몬은 알 수 없는 사용자의 경우 `126`을, 그 밖의 시작 실패의 경우 `127`을 보고합니다. 실제로 실행된 명령도 두 코드 중 하나를 반환할 수 있습니다. 명령이 없다고 결론짓기 전에 종료 이유와, 가능하면 표준 오류를 확인하세요.

종료 코드 `-1`은 데몬이 프로세스가 어떻게 끝났는지 판단하지 못했다는 뜻입니다. 프로세스가 실행되는 동안 로컬 샌드박스를 중지하면 이런 일이 생길 수 있습니다.

## 작업을 시작하고 출력 수집하기

다른 클라이언트가 결과를 수집해야 한다면 샌드박스 ID와 프로세스 ID를 보관하세요. 이 예제는 두 줄을 출력하는 작업을 시작하고, 끝날 때까지 기다린 다음, 처음부터 출력을 읽습니다.

=== "Go"

    ```go
    process, err := box.Command("sh", "-c", "echo first; sleep 2; echo second").Start(ctx)
    if err != nil {
        return err
    }
    if _, err := process.Wait(ctx); err != nil {
        return err
    }
    output, err := process.ReadOutput(ctx, 0)
    if err != nil {
        return err
    }
    fmt.Print(string(output.Stdout()))
    ```

    작업이 실행되는 동안에도 `ReadOutput`을 호출할 수 있습니다. 커서 0에서 시작해 반환된 `Position`을 다음 호출에 전달하세요. 프로세스가 종료되고 남은 출력을 모두 읽을 때까지 계속합니다. 요청한 출력을 더 이상 사용할 수 없으면 SDK는 `ErrOutputLost`를 반환합니다.

=== "TypeScript"

    `start`를 사용해 프로세스 핸들을 가져옵니다. 작업이 종료되면 `job.wait()`는 코드가 0이 아니더라도 `exitCode` 필드가 있는 객체를 반환합니다.

    ```typescript
    const command = sandbox.command("sh", "-c", "echo first; sleep 2; echo second");
    const job = await command.start();

    const { exitCode } = await job.wait();
    const output = await job.readOutput();

    process.stdout.write(output.stdout());
    process.stderr.write(output.stderr());
    console.log("Exit code:", exitCode);
    ```

    작업이 실행되는 동안 출력을 읽으려면 `{ resumeFrom: output.position }`을 다음 `readOutput` 호출에 전달합니다. `output.exited`가 설정될 때까지 계속하세요. 요청한 출력을 더 이상 사용할 수 없으면 SDK에서 `ProcessOutputLostError`가 발생합니다.

## 백그라운드 작업 찾고 중지하기

나중에 샌드박스에 다시 연결할 계획이라면 작업을 시작할 때 태그를 지정하세요. 이 예제는 5분 타이머를 시작합니다.

=== "Go"

    ```go
    job, err := box.Command("sleep", "300").Start(ctx, sandbox.WithProcessTag("timer"))
    if err != nil {
        return err
    }
    fmt.Println(job.ID())
    ```

=== "TypeScript"

    ```typescript
    const job = await sandbox.command("sleep", "300").start({ tag: "timer" });
    console.log(job.id);
    ```

[샌드박스에 다시 연결](lifecycle.md#create-and-find-a-sandbox)한 후 실행 중인 타이머 목록을 표시합니다. 여러 프로세스가 태그를 공유할 수 있으므로 프로세스 ID를 사용해 중지할 프로세스를 선택하세요.

=== "Go"

    ```go
    for job, err := range box.Processes(ctx, sandbox.ListProcessesOptions{
        Tag:    "timer",
        Status: sandbox.ProcessStatusRunning,
    }) {
        if err != nil {
            return err
        }
        fmt.Println(job.ID())
    }
    ```

=== "TypeScript"

    ```typescript
    for await (const job of sandbox.processes({ tag: "timer", status: "running" })) {
      console.log(job.id);
    }
    ```

선택한 프로세스 ID를 사용해 `SIGTERM`을 보낸 다음, 프로세스가 종료될 때까지 기다립니다.

=== "Go"

    ```go
    job, err := box.Process(ctx, id)
    if err != nil {
        return err
    }
    if err := job.Signal(ctx, sandbox.SignalTerm); err != nil {
        return err
    }
    _, err = job.Wait(ctx)
    return err
    ```

    Go [nohup 샘플](https://github.com/docker/sandbox-sdk-samples/tree/main/cmd/nohup)은 작업을 시작하고 이후 호출에서 로그를 확인하는 방법을 보여줍니다.

=== "TypeScript"

    ```typescript
    const job = await sandbox.process(processId);
    await job.signal("term");
    await job.wait();
    ```

## 도착하는 대로 출력 스트리밍하기

=== "Go"

    명령의 출력을 스트리밍하려면 `Stdout`과 `Stderr`를 설정하고 `Run`을 호출합니다. SDK는 출력이 도착하는 대로 각 스트림을 해당 writer에 씁니다. `Run`은 명령이 끝날 때까지 기다리며, 0이 아닌 상태로 종료되면 `*sandbox.ExitError`를 반환합니다.

    ```go
    cmd := box.Command("sh", "-c", "echo first; sleep 2; echo second")
    cmd.Stdout, cmd.Stderr = os.Stdout, os.Stderr
    return cmd.Run(ctx)
    ```

    이미 시작한 프로세스의 경우 `Start`나 `box.Process(ctx, id)`에서 핸들을 가져와 `FollowOutput`을 호출합니다. 처음부터 읽으려면 `0`을 전달하고, 이어서 읽으려면 `ReadOutput`이 반환한 위치를 전달합니다.

    ```go
    output := process.FollowOutput(ctx, 0)
    defer output.Close()

    _, err := io.Copy(os.Stdout, output)
    return err
    ```

    표준 출력만 따라가려면 세 번째 인수로 `sandbox.OutputStreamStdout`을 전달합니다. 종료 상태를 가져오려면 `process.Wait`를 사용합니다. 두 스트리밍 예제는 모두 프로세스 WebSocket을 사용하며, 배포가 이를 지원하지 않으면 `sandbox.ErrNotSupported`와 일치하는 오류를 반환합니다.

=== "TypeScript"

    명령을 시작할 때 출력 스트림을 `run`에 전달합니다. 0이 아닌 상태로 종료되면 프로미스가 `ProcessExitError`로 거부됩니다.

    ```typescript
    const command = sandbox.command("sh", "-c", "echo first; sleep 2; echo second");
    await command.run({ stdout: process.stdout, stderr: process.stderr });
    ```

    기존 프로세스의 경우 프로세스 ID를 사용해 처음부터 출력을 따라가거나, `readOutput`에서 얻은 위치를 `resumeFrom`으로 전달해 이어서 읽습니다.

    ```typescript
    import { once } from "node:events";

    const job = await sandbox.process(processId);

    for await (const chunk of job.followOutput({ resumeFrom: "0" })) {
      const stream = chunk.stream === "stderr" ? process.stderr : process.stdout;
      if (!stream.write(chunk.data)) {
        await once(stream, "drain");
      }
    }
    ```

    종료 상태를 가져오려면 `await job.wait()`를 사용합니다. 두 스트리밍 예제 모두 WebSocket 지원이 필요합니다.

## 터미널에 연결하기

터미널 입력이나 크기 조정 이벤트가 필요한 명령에는 의사 터미널(pseudo-terminal)을 사용합니다. 이 예제는 현재 터미널로 셸을 실행합니다.

=== "Go"

    ```go
    cmd := box.Command("sh")
    return cmd.Run(ctx, sandbox.WithProcessConsole(sandbox.CurrentConsole()))
    ```

    애플리케이션에서 입력과 출력을 처리하려면 `Process.Attach`를 사용합니다. 연결이 끊기면 마지막 출력 위치부터 다시 연결하세요. `OutputChunked`를 사용해 위치를 추적하고, 연결이 끊길 때 전송 중이던 입력은 손실되었을 수 있다고 간주하세요.

=== "TypeScript"

    ```typescript
    import { currentConsole } from "@docker/sandbox-sdk";

    await sandbox.command("sh").run({ console: currentConsole() });
    ```

    애플리케이션에서 입력과 출력을 처리하려면 `await job.attach()`를 호출합니다. 출력 이벤트의 `streamSequence`를 추적하고, 다시 연결할 때 마지막 시퀀스를 `resumeFrom`으로 전달하세요. 연결이 끊길 때 전송 중이던 입력은 손실될 수 있습니다.
