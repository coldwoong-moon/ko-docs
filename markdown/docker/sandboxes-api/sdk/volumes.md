<!-- 원문: https://docs.docker.com/sandboxes-api/sdk/volumes/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 영구 볼륨과 로컬 디렉터리

관리형 볼륨은 샌드박스를 삭제한 후에도 파일을 유지합니다. 빌드 캐시나 체크포인트처럼 다른 샌드박스에 필요한 데이터에 사용하세요. 애플리케이션과 샌드박스 간에 파일을 옮기려면 [파일 콘텐츠 API](https://docs.docker.com/reference/api/sandboxes/latest/operations/getSandboxFileContent/)를 사용하세요. 로컬 전송의 경우 [`sbx` 나이틀리 빌드를 설치](../connect.md#local)하세요.

나중에 복원할 수 있도록 샌드박스를 캡처하려면 [스냅샷 만들기](https://docs.docker.com/reference/api/sandboxes/latest/operations/createSnapshot/)를 참고하세요.

## 볼륨을 만들고 키트로 마운트하기

[배포가 관리형 볼륨의 생성과 연결을 지원하는지 확인](../cloud-vs-local.md#check-your-target)하세요. 키트는 마운트 경로에 볼륨을 선언해야 합니다. 해당 경로를 선언하는 모든 키트는 볼륨을 선택 사항으로 표시해야 합니다.

예제를 실행하기 전에 자리 표시자 `example/data-mixin`을 사용할 믹스인으로, `/home/agent/data`를 그 믹스인의 볼륨 경로로 바꾸세요. [키트를 확인](environments.md#preview-a-composition)하고 해당 경로의 볼륨 기능에 `optional: true`가 있는지 확인합니다. 계정에서 고유한 볼륨 이름을 선택하세요.

=== "Go"

    ```go
    volume, err := client.Volumes.Create(ctx, "agent-data")
    if err != nil {
        return err
    }
    box, err := client.Sandboxes.Create(ctx,
        sandbox.WithSpecKit("sbx/shell"),
        sandbox.WithSpecKit("example/data-mixin"),
        sandbox.WithSpecVolume("/home/agent/data", volume.ID()),
    )
    if err != nil {
        return err
    }
    fmt.Println(box.ID(), volume.ID())
    ```

=== "TypeScript"

    ```typescript
    const volume = await client.volumes.create("agent-data");
    console.log("Volume ID:", volume.id);

    const sandbox = await client.sandboxes.create({
      kits: ["sbx/shell", "example/data-mixin"],
      volumes: [{ path: "/home/agent/data", volumeId: volume.id }],
    });
    console.log("Sandbox ID:", sandbox.id);
    ```

샌드박스 생성에 실패해도 볼륨은 그대로 존재합니다. 다른 샌드박스에 연결하거나 삭제할 수 있도록 볼륨 ID를 보관하세요.

Cloud에서는 샌드박스마다 관리형 볼륨 하나를 연결할 수 있습니다. 한 번에 하나의 샌드박스만 볼륨을 점유할 수 있으므로, 재사용하기 전에 첫 번째 연결을 해제하세요.

## 볼륨 재사용 또는 제거하기

샌드박스 안의 마운트 경로에서 파일을 읽고 씁니다. 이후 샌드박스에서 해당 파일을 가져오려면 ID로 같은 볼륨을 연결하세요. 기존 연결이 있으면 연결, 이름 변경, 삭제 요청이 충돌을 반환할 수 있습니다.

두 리소스를 모두 제거하려면 먼저 샌드박스를 삭제하고 삭제가 끝날 때까지 기다립니다. 그런 다음 데이터가 더 이상 필요하지 않을 때 볼륨을 삭제하세요.

=== "Go"

    `client.Volumes.Get`, `List`, `Delete`를 사용해 볼륨을 찾고 제거합니다. 분리된 볼륨의 이름은 `Volume.Update`로 바꿉니다.

=== "TypeScript"

    볼륨을 찾으려면 `await client.volumes.get(volumeId)`를 사용하거나 `client.volumes.list()`를 반복합니다. 분리된 볼륨의 이름은 `await volume.update({ displayName })`으로 바꿉니다.

    ```typescript
    await sandbox.delete();
    await volume.delete();
    ```

## 로컬 디렉터리 마운트하기

컴퓨터에 있는 파일로 작업하려면 로컬 샌드박스를 만들 때 디렉터리를 작업 공간으로 마운트합니다. 샌드박스가 이 디렉터리에 쓸 수 있으므로 변경 사항이 호스트에 표시됩니다.

[로컬 클라이언트](../connect.md#local)를 사용하고 절대 경로를 지정하세요. 이 예제는 현재 디렉터리를 마운트합니다.

=== "Go"

    ```go
    dir, err := os.Getwd()
    if err != nil {
        return err
    }
    box, err := client.Sandboxes.Create(ctx,
        sandbox.WithSpecStorageMount(sandbox.StorageMount{
            Role:     sandbox.StorageRoleWorkspace,
            HostPath: dir,
        }),
    )
    if err != nil {
        return err
    }
    fmt.Println(box.ID())
    ```

=== "TypeScript"

    ```typescript
    const sandbox = await client.sandboxes.create({
      storageMounts: [{ role: "workspace", hostPath: process.cwd() }],
    });
    console.log(sandbox.id);
    ```

디렉터리를 둘 이상 마운트한다면 쓰기 가능한 작업 공간을 정확히 하나만 선택하세요.

=== "Go"

    작업 공간에는 `StorageRoleWorkspace`를, 나머지에는 `StorageRoleAttachment`를 사용합니다. 샌드박스가 읽기만 하면 되는 연결에는 `ReadOnly: true`를 설정하세요.

=== "TypeScript"

    작업 공간에는 `role: "workspace"`를, 나머지에는 `role: "attachment"`를 사용합니다. 샌드박스가 읽기만 하면 되는 연결에는 `readOnly: true`를 설정하세요.
