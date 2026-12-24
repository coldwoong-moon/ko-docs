<!-- 원문: https://docs.docker.com/extensions/extensions-sdk/dev/api/dashboard/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 대시보드

## 사용자 알림

토스트는 사용자에게 간단한 알림을 제공합니다. 일시적으로 나타나며 사용자 경험을 방해하지 않아야 합니다. 또한 사용자 입력 없이도 사라집니다.

### success

▸ **success**(`msg`): `void`

success 유형의 토스트 메시지를 표시하는 데 사용합니다.

```typescript
ddClient.desktopUI.toast.success("message");
```

### warning

▸ **warning**(`msg`): `void`

warning 유형의 토스트 메시지를 표시하는 데 사용합니다.

```typescript
ddClient.desktopUI.toast.warning("message");
```

### error

▸ **error**(`msg`): `void`

error 유형의 토스트 메시지를 표시하는 데 사용합니다.

```typescript
ddClient.desktopUI.toast.error("message");
```

메서드 매개변수와 사용할 수 있는 반환 타입에 대한 자세한 내용은 [Toast API 레퍼런스](https://docs.docker.com/reference/api/extensions-sdk/Toast/)를 참고하세요.

> 사용 중단된 사용자 알림
>
> 이 메서드들은 사용 중단되었으며 향후 버전에서 제거될 예정입니다. 위에 명시된 메서드를 사용하세요.

```typescript
window.ddClient.toastSuccess("message");
window.ddClient.toastWarning("message");
window.ddClient.toastError("message");
```

## 파일 선택 대화 상자 열기

이 함수는 사용자에게 파일이나 폴더를 선택하도록 요청하는 파일 선택 대화 상자를 엽니다.

▸ **showOpenDialog**(`dialogProperties`): `Promise`<[`OpenDialogResult`](https://docs.docker.com/reference/api/extensions-sdk/OpenDialogResult/)\>:

`dialogProperties` 매개변수는 대화 상자의 동작을 사용자 지정하기 위해 Electron에 전달되는 플래그 목록입니다. 예를 들어 `multiSelections`를 전달하면 사용자가 여러 파일을 선택할 수 있습니다. 전체 목록은 [Electron 문서](https://www.electronjs.org/docs/latest/api/dialog)를 참고하세요.

```typescript
const result = await ddClient.desktopUI.dialog.showOpenDialog({
  properties: ["openDirectory"],
});
if (!result.canceled) {
  console.log(result.paths);
}
```

## URL 열기

이 함수는 시스템 기본 브라우저로 외부 URL을 엽니다.

▸ **openExternal**(`url`): `void`

```typescript
ddClient.host.openExternal("https://docker.com");
```

> URL의 프로토콜은 `http` 또는 `https`여야 합니다.

메서드 매개변수와 사용할 수 있는 반환 타입에 대한 자세한 내용은 [Desktop 호스트 API 레퍼런스](https://docs.docker.com/reference/api/extensions-sdk/Host/)를 참고하세요.

> 사용 중단된 외부 URL 열기
>
> 이 메서드는 사용 중단되었으며 향후 버전에서 제거될 예정입니다. 위에 명시된 메서드를 사용하세요.

```typescript
window.ddClient.openExternal("https://docker.com");
```

## Dashboard 경로로 이동하기

확장에서 Docker Desktop Dashboard의 다른 부분으로 [이동](dashboard-routes-navigation.md)할 수도 있습니다.
