<!-- 원문: https://docs.docker.com/engine/storage/drivers/windowsfilter-driver/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# windowsfilter 스토리지 드라이버

`windowsfilter` 스토리지 드라이버는 Windows에서 Docker Engine의 기본 스토리지 드라이버입니다. `windowsfilter` 드라이버는 Windows 네이티브 파일 시스템 레이어를 사용해 Docker 레이어와 볼륨 데이터를 디스크에 저장합니다. `windowsfilter` 스토리지 드라이버는 NTFS로 포맷된 파일 시스템에서만 동작합니다.

## `windowsfilter` 스토리지 드라이버 구성하기

대부분의 사용 사례에서는 `windowsfilter` 스토리지 드라이버를 구성할 필요가 없습니다.

Windows에서 Docker Engine의 기본 스토리지 제한은 127GB입니다. 다른 스토리지 크기를 사용하려면 `windowsfilter` 스토리지 드라이버의 `size` 옵션을 설정합니다. [windowsfilter 옵션](https://docs.docker.com/reference/cli/dockerd/#windowsfilter-options)을 참고하세요.

데이터는 기본적으로 Docker 호스트의 `C:\ProgramData\docker` 안에 있는 `image`와 `windowsfilter` 하위 디렉터리에 저장됩니다. [데몬 구성 파일](https://docs.docker.com/reference/cli/dockerd/#on-windows)에서 `data-root` 옵션을 구성해 스토리지 위치를 변경할 수 있습니다.

```json
{
  "data-root": "d:\\docker"
}
```

구성 변경 사항을 적용하려면 데몬을 다시 시작해야 합니다.

## 추가 정보

Windows에서 컨테이너 스토리지가 동작하는 방식에 대한 자세한 내용은 Microsoft의 [Windows의 컨테이너 문서](https://learn.microsoft.com/en-us/virtualization/windowscontainers/manage-containers/container-storage)를 참고하세요.
