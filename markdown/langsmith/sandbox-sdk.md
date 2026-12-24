<!-- 원문: https://docs.langchain.com/langsmith/sandbox-sdk | LangSmith 0.18.3 | 라이선스: MIT | 번역 상태: 완료 -->

# 샌드박스 SDK 사용법

Python 또는 TypeScript SDK로 샌드박스를 프로그래밍 방식으로 만들고 관리합니다.

[LangSmith SDK](reference.md)는 샌드박스를 만들고 상호작용하는 프로그래밍 인터페이스를 제공합니다.

## 설치

=== "Python"

    ```bash
    # uv
    uv add langsmith

    # pip
    pip install langsmith
    ```

Python SDK에는 실시간 스트리밍과 `timeout=0`을 가능하게 하는 `websockets`가 포함되어 있습니다. TypeScript에서 웹소켓 스트리밍을 사용하려면 선택적 `ws` 패키지를 설치하세요.

```bash
npm install ws
```

## 샌드박스 만들고 실행하기

샌드박스는 기본 LangSmith 클라이언트의 일부입니다. Python에서는 `langsmith.sandbox`의 `Sandboxes`가 동기 인터페이스이고, `Client`와 `AsyncClient`의 `client.sandboxes`가 비동기 인터페이스입니다. TypeScript에서는 `Client`의 `client.sandboxes`를 사용합니다.

!!! note

    이 페이지의 LangSmith 샌드박스 예제에는 `langsmith>=0.18.0`(Python) 또는 `langsmith>=0.16.0`(TypeScript)이 필요합니다. 기존 설치를 업그레이드하려면 `pip install -U langsmith` 또는 `npm install langsmith@latest`를 실행하세요. 코드에서 `SandboxClient`를 사용한다면 [`SandboxClient`에서 마이그레이션하기](#migrate-from-sandboxclient)를 참고하세요.

클라이언트는 환경에서 `LANGSMITH_API_KEY`와 `LANGSMITH_ENDPOINT`를 읽으므로 샌드박스를 만들기 전에 둘 다 내보내세요.

```bash
export LANGSMITH_API_KEY="<LANGSMITH_API_KEY>"
export LANGSMITH_ENDPOINT="<LANGSMITH_ENDPOINT>"
```

`LANGSMITH_ENDPOINT`의 기본값은 `https://api.smith.langchain.com`(GCP US)입니다. [BYOC](https://docs.langchain.com/langsmith/byoc)에서는 데이터 플레인 URL로, [셀프 호스팅](https://docs.langchain.com/langsmith/self-hosted)에서는 인스턴스 URL로, 다른 Cloud 리전에서는 [해당 리전의 API URL](create-account-api-key.md#configure-the-sdk)로 설정하세요.

API 키를 설정하지 않으면 클라이언트는 `langsmith auth login`이 만드는 프로필을 사용합니다.

재사용 가능한 사용자 지정 파일 시스템 이미지에서 부팅하려면 스냅샷 ID나 이름을 전달하세요. 그 흐름은 [스냅샷](sandbox-snapshots.md)을 참고하세요.

=== "Python"

    ```python
    from langsmith.sandbox import Sandboxes

    # Client uses LANGSMITH_ENDPOINT and LANGSMITH_API_KEY from environment
    sandboxes = Sandboxes()

    # Create a sandbox with the default runtime and run code
    with sandboxes.sandbox() as sb:
        result = sb.run("python3 -c 'print(2 + 2)'")
        print(result.stdout)  # "4\n"
        print(result.success)  # True
    ```

## 명령 실행하기

모든 `run()` 호출은 `stdout`, `stderr`, `exit_code`, `success`가 있는 `ExecutionResult`를 반환합니다.

=== "Python"

    ```python
    with sandboxes.sandbox() as sb:
        result = sb.run("echo 'Hello, World!'")

        print(result.stdout)     # "Hello, World!\n"
        print(result.stderr)     # ""
        print(result.exit_code)  # 0
        print(result.success)    # True

        # Commands that fail return non-zero exit codes
        result = sb.run("exit 1")
        print(result.success)    # False
        print(result.exit_code)  # 1
    ```

## 출력 스트리밍하기

오래 실행되는 명령에서는 콜백이나 `CommandHandle`을 사용해 출력을 실시간으로 스트리밍하세요.

### 콜백으로 스트리밍하기

=== "Python"

    ```python
    import sys

    with sandboxes.sandbox() as sb:
        result = sb.run(
            "make build",
            timeout=600,
            on_stdout=lambda s: print(s, end=""),
            on_stderr=lambda s: print(s, end="", file=sys.stderr),
        )
        print(f"\nBuild {'succeeded' if result.success else 'failed'}")
    ```

### CommandHandle로 스트리밍하기

출력 스트림을 완전히 제어하려면 `wait=False`를 설정해 `CommandHandle`을 받으세요.

=== "Python"

    ```python
    with sandboxes.sandbox() as sb:
        handle = sb.run("make build", timeout=600, wait=False)

        print(f"Command ID: {handle.command_id}")

        for chunk in handle:
            prefix = "OUT" if chunk.stream == "stdout" else "ERR"
            print(f"[{prefix}] {chunk.data}", end="")

        result = handle.result
        print(f"\nExit code: {result.exit_code}")
    ```

### stdin 보내기와 명령 종료하기

=== "Python"

    ```python
    with sandboxes.sandbox() as sb:
        handle = sb.run(
            "python -c 'name = input(\"Name: \"); print(f\"Hello {name}\")'",
            timeout=30,
            wait=False,
        )

        for chunk in handle:
            if "Name:" in chunk.data:
                handle.send_input("World\n")
            print(chunk.data, end="")

        result = handle.result
    ```

실행 중인 명령을 종료합니다.

=== "Python"

    ```python
    with sandboxes.sandbox() as sb:
        handle = sb.run("python server.py", timeout=0, wait=False)

        for chunk in handle:
            print(chunk.data, end="")
            if "Ready" in chunk.data:
                break

        handle.kill()
    ```

### 실행 중인 명령에 다시 연결하기

클라이언트 연결이 끊기면 명령 ID를 사용해 다시 연결합니다.

=== "Python"

    ```python
    with sandboxes.sandbox() as sb:
        handle = sb.run("make build", timeout=600, wait=False)
        command_id = handle.command_id

        # Later, possibly in a different process
        handle = sb.reconnect(command_id)
        for chunk in handle:
            print(chunk.data, end="")
        result = handle.result
    ```

## 파일 작업

샌드박스에서 파일을 읽고 씁니다.

=== "Python"

    ```python
    with sandboxes.sandbox() as sb:
        # Write a file
        sb.write("/app/script.py", "print('Hello from file!')")

        # Run the script
        result = sb.run("python /app/script.py")
        print(result.stdout)  # "Hello from file!\n"

        # Read a file (returns bytes)
        content = sb.read("/app/script.py")
        print(content.decode())  # "print('Hello from file!')"

        # Write binary files
        sb.write("/app/data.bin", b"\x00\x01\x02\x03")
    ```

### 파일을 링크로 공유하기

브라우저 탭, `<a href>`, 웹훅 소비자처럼 API 키를 보낼 수 없는 대상에 파일 하나를 넘기려면, 바이트를 직접 읽는 대신 다운로드 링크를 발급하세요.

=== "Python"

    ```python
    link = sb.generate_download_url("/app/report.csv", expires_in_seconds=3600)
    print(link.download_url)
    ```

LangSmith Cloud에서 링크는 파일의 사본을 제공합니다. 업데이트를 공유하려면 파일 쓰기가 끝난 뒤 새 링크를 생성하세요. 링크가 만료되거나 샌드박스가 삭제되면 LangSmith는 사본 제공을 중단합니다. 캐시되거나 다운로드된 사본에는 계속 접근할 수 있습니다. 제한 사항과 레거시 동작은 [샌드박스 다운로드 링크](sandbox-download-links.md)를 참고하세요.

## Context Hub 저장소 마운트하기

[Context Hub](use-the-context-hub.md) 저장소를 마운트하면 샌드박스 코드가 파일 시스템으로 에이전트와 스킬에 접근할 수 있습니다. 저장소의 최신 커밋 트리는 마운트 경로에 미러링되고 샌드박스의 수명 동안 동기화된 상태로 유지되므로, 새 커밋이 재시작 없이 실행 중인 샌드박스에 나타납니다.

!!! warning

    Context Hub 마운트는 **읽기 전용**입니다. 동기화는 저장소에서 샌드박스로 가는 단방향입니다. 에이전트가 마운트 경로 아래에 쓴 파일은 저장소로 푸시되지 않으며 다음 동기화 때 덮어써집니다. 샌드박스 출력은 마운트 밖의 경로에 쓰고, 저장소에 넣어야 하는 내용이면 [SDK로 푸시](manage-contexts-sdk.md)하세요.

`mount_config`로 마운트를 전달합니다. 샌드박스를 만드는 API 키에 저장소 접근 권한이 있어야 하며, 없으면 생성이 `403`으로 실패합니다.

=== "Python"

    ```python
    from langsmith import AsyncClient
    from langsmith.sandbox import context_hub_mount, mount_config

    async def main():
        async with AsyncClient() as client:
            async with await client.sandboxes.sandbox(
                name="context-hub-mount-sandbox",
                mount_config=mount_config(
                    mounts=[
                        context_hub_mount(
                            id="memories",
                            mount_path="/memories",
                            repo="-/my-agent",
                        )
                    ],
                ),
            ) as sb:
                result = await sb.run("ls /memories")
                print(result.stdout)
    ```

`repo`는 저장소 핸들이며, 선택적으로 `owner/repo`처럼 소유자를 지정할 수 있습니다. 여기서 `-`는 현재 워크스페이스입니다. `mount_path`는 시스템 디렉터리 밖의 정리된 절대 경로여야 하며, 버킷 마운트나 Git 마운트와 달리 `/mnt/mounts`로 제한되지 않습니다.

동기화 동작, 동기화 제한, 저장소와 함께 버킷 및 Git 저장소를 마운트하는 방법은 [샌드박스 마운트](sandbox-mounts.md#mount-a-context-hub-repo)를 참고하세요.

## 샌드박스 크기 정하기

생성 시 샌드박스의 크기를 정하려면 `vcpus`, `mem_bytes`, `fs_capacity_bytes`(TypeScript에서는 `vCpus`, `memBytes`, `fsCapacityBytes`)를 전달하세요. 생략하면 샌드박스는 아래의 기본값을 받습니다.

=== "Python"

    ```python
    sb = sandboxes.create_sandbox(
        name="big-vm",
        vcpus=4,
        mem_bytes=16 * 1024**3,        # 16 GiB
        fs_capacity_bytes=32 * 1024**3, # 32 GiB
    )
    ```

| 리소스 | 기본값 | 범위 |
|----------|---------|-------|
| CPU | 0.5 vCPU | 0.05~16 vCPU. 코어 미만의 요청에는 `cpu_millicores`를 사용하세요(`500`은 0.5 vCPU). 이 값이 `vcpus`보다 우선합니다. |
| 메모리 | vCPU당 4GiB | 최대 64GiB. vCPU당 목표의 50% 이내여야 하므로 1 vCPU 샌드박스는 2~6GiB를 받습니다. CPU 없이 메모리를 설정하면 같은 비율로 CPU가 도출됩니다. |
| 파일 시스템 | 스냅샷 용량 | 최대 64GiB이며, 부팅에 사용하는 스냅샷보다 작을 수 없습니다. |

호스트에 여유 용량이 있으면 샌드박스는 요청한 CPU의 두 배까지 버스트합니다. `update_sandbox` / `updateSandbox`로 기존 샌드박스의 크기를 조정하면 다음 시작 때 적용되며, 크기 조정에는 vCPU당 비율이 아니라 64GiB 상한만 적용됩니다.

!!! note

    자유 형식의 `labels`(샌드박스당 최대 128개, 키당 256바이트, 값당 4096바이트)는 생성 시 REST API로 설정할 수 있습니다. 샌드박스는 재정의하지 않는 한 스냅샷의 레이블을 상속합니다. `langsmith.sandbox` 클라이언트는 아직 이 필드를 노출하지 않습니다.

## CPU 아키텍처 선택하기

샌드박스는 `amd64`(x86-64) 호스트나 `arm64` 호스트에서 실행됩니다. 샌드박스를 만들 때 `architecture`를 설정해 선택하세요. 생략하면 샌드박스는 스냅샷의 아키텍처에서 실행됩니다. 기본 런타임과 다른 [시스템 스냅샷](sandbox-snapshots.md#understand-system-snapshots)은 배포의 기본 아키텍처를 사용하며, LangSmith Cloud에서는 `amd64`입니다.

!!! note

    LangSmith Cloud에서 `arm64` 샌드박스는 AWS US 리전(`aws.api.smith.langchain.com`)에서만 사용할 수 있습니다. 다른 모든 클라우드 리전은 `amd64` 샌드박스만 실행하고 `arm64` 요청을 거부하며, [BYOC](https://docs.langchain.com/langsmith/byoc) 데이터 플레인도 마찬가지입니다. 셀프 호스팅 배포에서 사용할 수 있는 아키텍처는 운영하는 샌드박스 호스트에 따라 다릅니다.

    `architecture`에는 Python `langsmith` 버전 0.16.9 이상, TypeScript `langsmith` 버전 0.14.6 이상, Go `github.com/langchain-ai/langsmith-go` v0.35.1 이상 또는 Java `com.langchain.smith:langsmith-java` 버전 0.1.0-beta.31 이상이 필요합니다.

아래 예제는 `arm64`를 요청합니다. LangSmith Cloud에서는 AWS US 리전의 API 키로 그 리전을 대상으로 실행하세요.

```bash
export LANGSMITH_ENDPOINT="https://aws.api.smith.langchain.com"
```

셀프 호스팅 배포에서는 `LANGSMITH_ENDPOINT`를 인스턴스 URL로 설정된 상태로 유지하세요.

=== "Python"

    ```python
    from langsmith.sandbox import Sandboxes

    sandboxes = Sandboxes()
    with sandboxes.sandbox(architecture="arm64") as sandbox:
        result = sandbox.run("uname -m")
        print(result.stdout)  # aarch64
    ```

시스템 스냅샷에는 배포가 실행하는 각 아키텍처용 빌드가 있으므로 샌드박스는 요청한 아키텍처의 빌드를 부팅합니다. 다른 스냅샷은 모두 단일 아키텍처용으로 빌드되며, 다른 아키텍처를 요청하면 `422` 오류로 실패합니다. 자체 이미지를 `arm64`에서 실행하려면 [그 아키텍처용으로 스냅샷을 빌드](sandbox-snapshots.md#build-for-a-cpu-architecture)하세요.

요청한 아키텍처의 호스트를 실행하지 않는 배포도 `422`를 반환합니다. AWS US를 제외한 모든 클라우드 리전과 모든 BYOC 데이터 플레인이 `arm64`에 대해 이렇게 동작합니다.

샌드박스 응답과 스냅샷 응답에는 `architecture`가 보고됩니다. LangSmith가 아키텍처를 기록하기 전에 빌드한 스냅샷, 그 스냅샷으로 만든 샌드박스, 스냅샷이 삭제된 샌드박스에는 이 값이 없을 수 있습니다. 아키텍처를 보고하지 않는 스냅샷은 아키텍처를 지정하지 않은 생성 요청만 받습니다. 중첩 가상화(`nested_virtualization`)는 `amd64` 샌드박스에서만 사용할 수 있습니다.

## 비영구 샌드박스 만들기

비영구 샌드박스는 실행되는 동안에만 파일 시스템 쓰기를 유지합니다. 중지 후 파일이 필요하지 않은 일회용 코드 실행이나 평가에 사용하세요. 비영구 샌드박스에는 스토리지 요금이 발생하지 않지만 컴퓨팅 사용량은 여전히 적용됩니다.

영속성은 기본적으로 활성화되어 있습니다. 사용하지 않으려면 샌드박스를 만들 때 `persistent`를 `false`로 설정하세요. 이 설정은 기존 샌드박스가 아니라 새 샌드박스에 적용됩니다.

!!! note

    이 예제들은 Python `langsmith` 버전 0.14.17 이상, TypeScript `langsmith` 버전 0.11.7 이상, Go `github.com/langchain-ai/langsmith-go` v0.29.3, Java `com.langchain.smith:langsmith-java` 버전 0.1.0-beta.28을 사용합니다.

[샌드박스 만들고 실행하기](#create-and-run-a-sandbox)에 설명된 대로 `LANGSMITH_API_KEY`와 `LANGSMITH_ENDPOINT`를 설정하세요. 샌드박스가 실행되는 동안에는 명령 사이에 파일이 계속 유지됩니다.

=== "Python"

    ```python
    from langsmith.sandbox import Sandboxes

    sandboxes = Sandboxes()
    with sandboxes.sandbox(persistent=False) as sandbox:
        sandbox.run("echo hello > /tmp/example.txt")
        result = sandbox.run("cat /tmp/example.txt")
        print(result.stdout)
    ```

Python 컨텍스트 관리자는 블록이 끝나면 샌드박스를 삭제합니다. 수동으로 정리하려면 `sandboxes.create_sandbox(persistent=False)`를 사용하고 작업이 끝나면 `sandbox.delete()`를 호출하세요. TypeScript의 `finally` 블록은 명령이 실패해도 샌드박스를 삭제합니다.

!!! warning

    유휴 타임아웃과 명시적 중지는 모두 파일 시스템 쓰기를 버립니다. 다음 시작은 스냅샷에서 새로 부팅합니다. 중지되기 전에 출력을 샌드박스 밖에 저장하세요. `delete_after_stop_seconds`를 설정해도 이 쓰기는 보존되지 않습니다.

비영구 샌드박스는 중지 시 메모리를 보존하거나 파일 시스템을 스냅샷으로 캡처할 수 없습니다. 다른 샌드박스에서 캡처한 일부 스냅샷은 비영구 샌드박스를 부팅할 수 없습니다. 기본 스냅샷이나 호환되는 [사용자 지정 스냅샷](sandbox-snapshots.md)을 사용하세요. 디스크 용량은 vCPU당 16GiB로 제한됩니다.

## 샌드박스 수명과 보존

샌드박스는 **유휴 활동**과 **`stopped`** 상태를 기준으로 하는 2단계 보존 모델을 따릅니다.

| 필드 | 제어 대상 | 작동 시점 |
|-------|------------------|---------------|
| `idle_ttl_seconds` | 런처는 이 시간(초) 동안 활동이 없으면 샌드박스를 중지합니다. 명령 실행이나 파일 I/O가 있으면 타이머가 재설정됩니다. `0`은 유휴 중지를 비활성화합니다. | 생략 시 기본값 `600`(10분). |
| `delete_after_stop_seconds` | 샌드박스가 `stopped` 상태가 되면 이 타이머가 시작됩니다. 시간이 지나면 서버 측 정리 작업이 샌드박스 행과 파일 시스템 복제본을 영구적으로 삭제합니다. `0`은 중지 기준 삭제를 비활성화합니다(수동 정리 필요). | 생략 시 서버가 구성된 기본값(보통 14일)을 적용합니다. |

두 값 모두 60의 배수여야 하며(분 단위), `delete_after_stop_seconds`의 상한은 7776000(90일)입니다. 전체 수명 주기는 다음과 같습니다.

```
running ──(idle for idle_ttl_seconds)──▶ stopped ──(delete_after_stop_seconds)──▶ deleted
```

유휴 타임아웃 전에 리소스를 해제하려면 `stop_sandbox` / `stopSandbox`를 명시적으로 호출할 수도 있습니다. 이때도 `stopped_at`이 채워지고 삭제 타이머가 시작됩니다. 이후 다시 시작할 필요는 없습니다. 중지된 샌드박스는 다음 명령, 파일 작업, 서비스 URL 요청에서 깨어납니다.

=== "Python"

    ```python
    # Default retention (server defaults: 10-min idle stop, 14-day delete)
    with sandboxes.sandbox() as sb:
        sb.run("echo hello")

    # Aggressive: stop after 5 min idle, delete 1 hour after stop
    sb = sandboxes.create_sandbox(
        idle_ttl_seconds=300,
        delete_after_stop_seconds=3600,
    )

    # Long-running: never auto-stop, delete 7 days after manual stop
    sb = sandboxes.create_sandbox(
        idle_ttl_seconds=0,
        delete_after_stop_seconds=604800,
    )

    # Update retention on an existing sandbox
    sb = sandboxes.update_sandbox(
        sb.name,
        idle_ttl_seconds=1800,
        delete_after_stop_seconds=2592000,  # 30 days
    )
    ```

## 명령 수명 주기와 TTL

샌드박스 데몬은 두 가지 타임아웃 메커니즘으로 명령 세션의 수명 주기를 관리합니다.

- **세션 TTL(완료된 명령)**: 명령이 끝나면 세션은 TTL 기간(기본값: 5분) 동안 메모리에 남습니다. 이 기간에는 다시 연결해 출력을 가져올 수 있습니다. TTL이 만료되면 세션이 정리됩니다. 세션을 무기한 유지하려면 `ttl_seconds`를 `-1`로 설정하세요.
- **유휴 타임아웃(실행 중인 명령)**: 연결된 클라이언트가 없는 실행 중인 명령은 유휴 타임아웃(기본값: 1시간) 후 종료됩니다. 유휴 타이머는 클라이언트가 연결될 때마다 재설정됩니다. 유휴 타임아웃을 없애려면 `idle_timeout`을 `-1`로 설정하세요.

### 수명 주기 옵션 결합하기

=== "Python"

    ```python
    with sandboxes.sandbox() as sb:
        # Long-running task: 30-min idle timeout, 1-hour session TTL
        handle = sb.run(
            "python train.py",
            timeout=0,              # No command timeout
            idle_timeout=1800,      # Kill after 30min with no clients
            ttl_seconds=3600,       # Keep session for 1 hour after exit
            wait=False,
        )

        # Fire-and-forget: no idle timeout, infinite TTL
        handle = sb.run(
            "python background_job.py",
            timeout=0,
            idle_timeout=-1,        # Never kill due to idle
            ttl_seconds=-1,         # Keep session forever
            wait=False,
        )
    ```

유휴 타임아웃을 기다리지 않고 마지막 클라이언트의 연결이 끊기는 즉시 명령을 종료하려면 `kill_on_disconnect=True`(Python) 또는 `killOnDisconnect: true`(TypeScript)를 설정하세요.

## 서비스 URL(Python)

인증된 URL로 샌드박스 안에서 실행되는 HTTP 서비스에 접근합니다. 브라우저에서 열거나, 코드에서 호출하거나, 팀원과 공유할 수 있습니다.

```python
with sandboxes.sandbox() as sb:
    sb.run("python -m http.server 8000", timeout=0, wait=False)

    svc = sb.service(port=8000)

    # Open in a browser
    print(svc.browser_url)

    # Or make requests with built-in helpers (auth is injected automatically)
    resp = svc.get("/api/data")
    resp = svc.post("/api/data", json={"key": "value"})
```

사용 사례, REST API 접근, 전체 FastAPI 예제를 포함한 자세한 내용은 [서비스 URL](sandbox-service-urls.md)을 참고하세요.

## TCP 터널(Python)

샌드박스 안에서 실행되는 모든 TCP 서비스에 로컬에 있는 것처럼 접근합니다. 터널은 로컬 TCP 포트를 열고 웹소켓을 통해 샌드박스 안의 대상 포트로 연결을 전달합니다.

```python
import psycopg2

# Snapshot built from the official postgres:16 image
sb = sandboxes.create_sandbox(snapshot_id=postgres_snapshot_id)
pg_handle = sb.run(
    "POSTGRES_HOST_AUTH_METHOD=trust docker-entrypoint.sh postgres",
    timeout=0,
    wait=False,
)
import time; time.sleep(6)  # Wait for Postgres to start

try:
    with sb.tunnel(remote_port=5432, local_port=25432) as t:
        conn = psycopg2.connect(
            host="127.0.0.1",
            port=t.local_port,
            user="postgres",
        )
        cursor = conn.cursor()
        cursor.execute("SELECT version()")
        print(cursor.fetchone())
        conn.close()
finally:
    pg_handle.kill()
    sandboxes.delete_sandbox(sb.name)
```

터널은 모든 TCP 서비스(Redis, HTTP 서버 등)에서 동작하며 여러 터널을 동시에 열 수 있습니다.

```python
with sb.tunnel(remote_port=5432, local_port=25432) as t1, \
     sb.tunnel(remote_port=6379, local_port=26379) as t2:
    # Use both Postgres and Redis simultaneously
    pass
```

## 비동기 지원(Python)

Python에서 `client.sandboxes`는 `Client`와 `AsyncClient` 모두에서 비동기이며 `Sandboxes`와 같은 메서드를 제공합니다.

```python
from langsmith import AsyncClient

async def main():
    async with AsyncClient() as client:
        async with await client.sandboxes.sandbox() as sb:
            result = await sb.run("python -c 'print(1 + 1)'")
            print(result.stdout)  # "2\n"

            await sb.write("/app/test.txt", "async content")
            content = await sb.read("/app/test.txt")
            print(content.decode())

            # Async streaming
            handle = await sb.run("make build", timeout=600, wait=False)
            async for chunk in handle:
                print(chunk.data, end="")
            result = await handle.result

            # Async service URLs
            svc = await sb.service(port=8000)
            resp = await svc.get("/api/data")
            url = await svc.get_service_url()
            token = await svc.get_token()
```

## `SandboxClient`에서 마이그레이션하기

`SandboxClient`와 `AsyncSandboxClient`(Python), `SandboxClient`(TypeScript)는 `langsmith` 0.18.0(Python)과 0.16.0(TypeScript)부터 사용 중단되었습니다. 계속 동작하지만 프로세스당 한 번 사용 중단 경고를 내보내며 새 기능은 추가되지 않습니다. 향후 메이저 릴리스에서 제거됩니다.

대체 항목은 같은 메서드를 제공하므로 생성 방법만 바뀝니다.

=== "Python"

    ```python
    # Before
    from langsmith.sandbox import SandboxClient

    client = SandboxClient()
    sb = client.create_sandbox()

    # After
    from langsmith.sandbox import Sandboxes

    sandboxes = Sandboxes()
    sb = sandboxes.create_sandbox()
    ```

Python에서는 `langsmith`에서 `Client`와 `AsyncClient`를, `langsmith.sandbox`에서 `Sandboxes`를 임포트하세요.

| 이전 | 이후 |
| --- | --- |
| `SandboxClient()` | `Sandboxes()` |
| `AsyncSandboxClient()` | `AsyncClient().sandboxes` 또는 `Client().sandboxes` |
| `SandboxClient(api_key=..., api_endpoint=".../api/v2/sandboxes")` | `Sandboxes(client=Client(api_key=..., api_url="..."))` |
| `SandboxClient(timeout=..., max_retries=..., headers=...)` | `Sandboxes(client=Client(), timeout=..., max_retries=..., headers=...)` |

TypeScript에서는 `langsmith`에서 `Client`를, `langsmith/sandbox`에서 `Sandboxes`를 임포트하세요.

| 이전 | 이후 |
| --- | --- |
| `new SandboxClient()` | `new Client().sandboxes` |
| `new SandboxClient({ apiKey, apiEndpoint: ".../api/v2/sandboxes" })` | `new Client({ apiKey, apiUrl: "..." }).sandboxes` |
| `new SandboxClient({ maxRetries, maxConcurrency, headers })` | `new Sandboxes({ client: new Client(), maxRetries, maxConcurrency, headers })` |

Python에서 `client.sandboxes`는 `Client`와 `AsyncClient` 모두에서 비동기입니다. 동기 코드에는 `Sandboxes()`, `Sandboxes(client=client)`, `client.sandboxes.to_sync()` 중 하나를 사용하세요.

## 샌드박스 활동 추적하기

예제를 실행하기 전에 [에이전트를 만들고 에이전트 주소 지정을 구성](create-an-agent.md#configure-tracing-for-the-agent)하세요.

샌드박스 안의 코드가 에이전트로 트레이스를 보내려면 Python에서는 `langsmith>=0.14.9`, TypeScript에서는 `langsmith@>=0.11.0`이 필요합니다.

샌드박스 안에서 실행되는 코드에서 트레이스를 보내려면 `run()`의 `env` 매개변수로 LangSmith 추적 환경 변수를 전달하세요. 모든 트레이스가 전달되도록 프로세스가 종료되기 전에 `flush()`를 호출하세요.

=== "Python"

    ```python
    from langsmith.sandbox import Sandboxes

    sandboxes = Sandboxes()

    tracing_env = {
        "LANGSMITH_API_KEY": "lsv2_pt_...",
        "LANGSMITH_ENDPOINT": "https://api.smith.langchain.com",
        "LANGSMITH_TRACING": "true",
        "LANGSMITH_AGENT_ID": "<your-agent-id>",
        "LANGSMITH_AGENT_ENVIRONMENT": "production",
    }

    with sandboxes.sandbox() as sandbox:
        sandbox.run("pip install langsmith", timeout=120, env=tracing_env)
        result = sandbox.run("python3 my_agent.py", env=tracing_env)
        print(result.stdout)
    ```

샌드박스 안에서 LangSmith로 계측된 모든 코드(`@traceable`, LangChain, LangGraph)는 주입된 환경 변수에서 추적 구성을 자동으로 가져옵니다.

!!! warning

    샌드박스 프로세스가 종료되기 전에 항상 `flush()`를 호출하세요. Python에서는 `langsmith.Client().flush()`, TypeScript에서는 `await new Client().flush()`입니다. 그러지 않으면 명령이 끝날 때 컨테이너가 제거되므로 트레이스가 손실될 수 있습니다.

## 오류 처리

두 SDK 모두 구체적인 오류 처리를 위한 타입이 지정된 예외를 제공합니다.

=== "Python"

    ```python
    from langsmith.sandbox import (
        SandboxClientError,       # Base exception
        ResourceCreationError,    # Provisioning failed
        ResourceNotFoundError,    # Resource doesn't exist
        ResourceTimeoutError,     # Operation timed out
        SandboxNotReadyError,     # Sandbox not ready yet
        SandboxConnectionError,   # Network/WebSocket error
        CommandTimeoutError,      # Command exceeded timeout
        QuotaExceededError,       # Quota limit reached
    )

    try:
        with sandboxes.sandbox() as sb:
            result = sb.run("sleep 999", timeout=10)
    except CommandTimeoutError as e:
        print(f"Command timed out: {e}")
    except ResourceNotFoundError as e:
        print(f"{e.resource_type} not found: {e}")
    except SandboxClientError as e:
        print(f"Error: {e}")
    ```

!!! note

    자세한 내용은 GitHub의 [Python](https://github.com/langchain-ai/langsmith-python/tree/main/src/langsmith/sandbox) 또는 [TypeScript](https://github.com/langchain-ai/langsmith-javascript/tree/main/src/lib/sandbox) 샌드박스 SDK 레퍼런스를 참고하세요.
