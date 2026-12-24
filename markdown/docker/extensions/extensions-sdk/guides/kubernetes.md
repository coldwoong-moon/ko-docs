<!-- 원문: https://docs.docker.com/extensions/extensions-sdk/guides/kubernetes/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 확장에서 Kubernetes와 상호 작용하기

Extensions SDK는 Docker Desktop이 관리하는 Kubernetes 클러스터나 KinD 같은 다른 도구로 만든 클러스터와 직접 상호 작용하는 API 메서드를 제공하지 않습니다. 하지만 이 페이지에서는 다른 SDK API를 사용해 확장에서 Kubernetes 클러스터와 간접적으로 상호 작용하는 방법을 제공합니다.

Docker Desktop이 관리하는 Kubernetes와 직접 상호 작용하는 API를 요청하려면 Extensions SDK GitHub 저장소의 [이 이슈](https://github.com/docker/extensions-sdk/issues/181)에 추천을 눌러 주세요.

## 사전 요구 사항

### Kubernetes 켜기

Docker Desktop에 내장된 Kubernetes를 사용해 단일 노드 Kubernetes 클러스터를 시작할 수 있습니다.
`kubeconfig` 파일은 `kubectl` 명령줄 도구나 다른 클라이언트와 함께 사용할 때 Kubernetes에 대한 접근을 구성하는 데 사용됩니다.
Docker Desktop은 미리 구성된 로컬 `kubeconfig` 파일과 `kubectl` 명령을 사용자의 홈 영역에 편리하게 제공합니다. 이는 Docker Desktop에서 Kubernetes를 활용하려는 사용자가 빠르게 접근할 수 있는 편리한 방법입니다.

## 확장의 일부로 `kubectl` 제공하기

확장이 Kubernetes 클러스터와 상호 작용해야 한다면 `kubectl` 명령줄 도구를 확장의 일부로 포함하는 것을 권장합니다. 이렇게 하면 확장을 설치하는 사용자의 호스트에 `kubectl`이 설치됩니다.

여러 플랫폼용 `kubectl` 명령줄 도구를 Docker 확장 이미지의 일부로 제공하는 방법은 [멀티 아키텍처 확장 빌드하기](../extensions/multi-arch.md#adding-multi-arch-binaries)를 참고하세요.

## 예제

다음 코드 조각은 [Kubernetes 샘플 확장](https://github.com/docker/extensions-sdk/tree/main/samples/kubernetes-sample-extension)에 모아 두었습니다. 이 샘플은 `kubectl` 명령줄 도구를 함께 제공해 Kubernetes 클러스터와 상호 작용하는 방법을 보여 줍니다.

### Kubernetes API 서버에 연결할 수 있는지 확인하기

`Dockerfile`에서 `kubectl` 명령줄 도구를 확장 이미지에 추가하고 `metadata.json`에 정의하면, 확장을 설치할 때 Extensions 프레임워크가 사용자의 호스트에 `kubectl`을 배포합니다.

JS API `ddClient.extension.host?.cli.exec`를 사용해 `kubectl` 명령을 실행할 수 있습니다. 예를 들어 특정 컨텍스트에서 Kubernetes API 서버에 연결할 수 있는지 확인하려면 다음과 같이 합니다.

```typescript
const output = await ddClient.extension.host?.cli.exec("kubectl", [
  "cluster-info",
  "--request-timeout",
  "2s",
  "--context",
  "docker-desktop",
]);
```

### Kubernetes 컨텍스트 목록 표시하기

```typescript
const output = await ddClient.extension.host?.cli.exec("kubectl", [
  "config",
  "view",
  "-o",
  "jsonpath='{.contexts}'",
]);
```

### Kubernetes 네임스페이스 목록 표시하기

```typescript
const output = await ddClient.extension.host?.cli.exec("kubectl", [
  "get",
  "namespaces",
  "--no-headers",
  "-o",
  'custom-columns=":metadata.name"',
  "--context",
  "docker-desktop",
]);
```

## kubeconfig 파일 유지하기

아래에는 호스트 파일 시스템에서 `kubeconfig` 파일을 읽고 유지하는 여러 방법이 나와 있습니다. 사용자는 언제든지 `kubeconfig` 파일에 Kubernetes 컨텍스트를 추가하거나, 편집하거나, 제거할 수 있습니다.

> 경고
>
> `kubeconfig` 파일은 매우 민감하며, 발견될 경우 공격자에게 Kubernetes 클러스터에 대한 관리자 접근 권한을 줄 수 있습니다.

### 확장의 백엔드 컨테이너

확장이 `kubeconfig` 파일을 읽은 후 유지해야 한다면, 파일 내용을 메모리나 컨테이너 파일 시스템 내 어딘가에 저장하는 HTTP POST 엔드포인트를 노출하는 백엔드 컨테이너를 둘 수 있습니다. 이렇게 하면 사용자가 확장에서 나와 Docker Desktop의 다른 부분으로 이동했다가 돌아와도 `kubeconfig` 파일을 다시 읽을 필요가 없습니다.

```typescript
export const updateKubeconfig = async () => {
  const kubeConfig = await ddClient.extension.host?.cli.exec("kubectl", [
    "config",
    "view",
    "--raw",
    "--minify",
    "--context",
    "docker-desktop",
  ]);
  if (kubeConfig?.stderr) {
    console.log("error", kubeConfig?.stderr);
    return false;
  }

  // call backend container to store the kubeconfig retrieved into the container's memory or filesystem
  try {
    await ddClient.extension.vm?.service?.post("/store-kube-config", {
      data: kubeConfig?.stdout,
    });
  } catch (err) {
    console.log("error", JSON.stringify(err));
  }
};
```

### Docker 볼륨

볼륨은 Docker 컨테이너가 생성하고 사용하는 데이터를 유지하는 데 권장되는 메커니즘입니다. 볼륨을 활용해 `kubeconfig` 파일을 유지할 수 있습니다.
`kubeconfig`를 볼륨에 유지하면 확장 창이 닫혀도 `kubeconfig` 파일을 다시 읽을 필요가 없습니다. 따라서 확장에서 나와 Docker Desktop의 다른 부분으로 이동할 때 데이터를 유지하는 데 적합합니다.

```typescript
const kubeConfig = await ddClient.extension.host?.cli.exec("kubectl", [
  "config",
  "view",
  "--raw",
  "--minify",
  "--context",
  "docker-desktop",
]);
if (kubeConfig?.stderr) {
  console.log("error", kubeConfig?.stderr);
  return false;
}

await ddClient.docker.cli.exec("run", [
  "--rm",
  "-v",
  "my-vol:/tmp",
  "alpine",
  "/bin/sh",
  "-c",
  `"touch /tmp/.kube/config && echo '${kubeConfig?.stdout}' > /tmp/.kube/config"`,
]);
```

### 확장의 `localStorage`

`localStorage`는 브라우저의 웹 스토리지 메커니즘 중 하나입니다. 사용자는 이를 통해 데이터를 키-값 쌍으로 브라우저에 저장해 나중에 사용할 수 있습니다.
`localStorage`는 브라우저(확장 창)가 닫혀도 데이터를 지우지 않습니다. 따라서 확장에서 나와 Docker Desktop의 다른 부분으로 이동할 때 데이터를 유지하는 데 적합합니다.

```typescript
localStorage.setItem("kubeconfig", kubeConfig);
```

```typescript
localStorage.getItem("kubeconfig");
```
