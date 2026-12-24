<!-- 원문: https://docs.docker.com/extensions/extensions-sdk/dev/api/dashboard-routes-navigation/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 탐색

`ddClient.desktopUI.navigate`를 사용하면 컨테이너 탭, 이미지 탭, 특정 컨테이너의 로그 등 Docker Desktop의 특정 화면으로 이동할 수 있습니다.

예를 들어 특정 컨테이너의 로그로 이동하려면 다음과 같이 합니다.

```typescript
const id = '8c7881e6a107';
try {
  await ddClient.desktopUI.navigate.viewContainerLogs(id);
} catch (e) {
  console.error(e);
  ddClient.desktopUI.toast.error(
    `Failed to navigate to logs for container "${id}".`
  );
}
```

#### 매개변수

| 이름 | 타입 | 설명 |
| :--- | :------- | :--- |
| `id` | `string` | 전체 컨테이너 ID(예: `46b57e400d801762e9e115734bf902a2450d89669d85881058a46136520aca28`). `docker ps` 명령에 `--no-trunc` 플래그를 사용하면 전체 컨테이너 ID를 표시할 수 있습니다. |

#### 반환값

`Promise`<`void`\>

컨테이너가 존재하지 않으면 실패하는 프로미스.

모든 탐색 메서드에 대한 자세한 내용은 [Navigation API 레퍼런스](https://docs.docker.com/reference/api/extensions-sdk/NavigationIntents/)를 참고하세요.

> 사용 중단된 탐색 메서드
>
> 이 메서드들은 사용 중단되었으며 향후 버전에서 제거될 예정입니다. 위에 명시된 메서드를 사용하세요.

```typescript
window.ddClient.navigateToContainers();
// id - the full container id, e.g. `46b57e400d801762e9e115734bf902a2450d89669d85881058a46136520aca28`
window.ddClient.navigateToContainer(id);
window.ddClient.navigateToContainerLogs(id);
window.ddClient.navigateToContainerInspect(id);
window.ddClient.navigateToContainerStats(id);

window.ddClient.navigateToImages();
window.ddClient.navigateToImage(id, tag);

window.ddClient.navigateToVolumes();
window.ddClient.navigateToVolume(volume);

window.ddClient.navigateToDevEnvironments();
```
