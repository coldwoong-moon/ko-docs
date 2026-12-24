<!-- 원문: https://docs.docker.com/desktop/features/usbip/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# Docker Desktop에서 USB/IP 사용하기

**대상:** Docker Desktop for Mac, Linux, Windows with the Hyper-V backend

USB/IP를 사용하면 네트워크를 통해 USB 장치를 공유할 수 있으며, 공유한 장치는 Docker 컨테이너 안에서 접근할 수 있습니다. 이 페이지에서는 Docker Desktop을 실행하는 머신에 연결된 USB 장치를 공유하는 방법을 중점적으로 다룹니다. 필요에 따라 다음 과정을 반복하여 추가 USB 장치를 연결하고 사용할 수 있습니다.

!!! note "Note"

    Docker Desktop에는 많은 일반적인 USB 장치용 드라이버가 내장되어 있지만, Docker는 모든 USB 장치가 이 설정에서 작동한다고 보장할 수 없습니다.

## 설정 및 사용

### 1단계: USB/IP 서버 실행하기

USB/IP를 사용하려면 USB/IP 서버를 실행해야 합니다. 이 가이드에서는 [jiegec/usbip](https://github.com/jiegec/usbip)에서 제공하는 구현을 사용합니다.

1. 저장소를 클론합니다.

    ```console
    $ git clone https://github.com/jiegec/usbip
    $ cd usbip
    ```

2. 에뮬레이션된 휴먼 인터페이스 장치(HID, Human Interface Device) 예제를 실행합니다.

    ```console
    $ env RUST_LOG=info cargo run --example hid_keyboard
    ```

### 2단계: 특권 Docker 컨테이너 시작하기

USB 장치를 연결하려면 PID 네임스페이스를 `host`로 설정하여 특권(privileged) Docker 컨테이너를 시작합니다.

```console
$ docker run --rm -it --privileged --pid=host alpine
```

`--privileged`는 컨테이너에 호스트에 대한 전체 접근 권한을 부여하고, `--pid=host`는 컨테이너가 호스트의 프로세스 네임스페이스를 공유할 수 있게 합니다.

### 3단계: PID 1의 마운트 네임스페이스로 들어가기

컨테이너 안에서 `init` 프로세스의 마운트 네임스페이스로 들어가 미리 설치된 USB/IP 도구에 접근합니다.

```console
$ nsenter -t 1 -m
```

### 4단계: USB/IP 도구 사용하기

이제 다른 시스템에서와 마찬가지로 USB/IP 도구를 사용할 수 있습니다.

#### USB 장치 목록 표시하기

호스트에서 내보낼 수 있는 USB 장치의 목록을 표시하려면 다음과 같이 합니다.

```console
$ usbip list -r host.docker.internal
```

예상 출력은 다음과 같습니다.

```console
Exportable USB devices
======================
 - host.docker.internal
      0-0-0: unknown vendor : unknown product (0000:0000)
           : /sys/bus/0/0/0
           : (Defined at Interface level) (00/00/00)
           :  0 - unknown class / unknown subclass / unknown protocol (03/00/00)
```

#### USB 장치 연결하기

특정 USB 장치, 이 경우 에뮬레이션된 키보드를 연결하려면 다음과 같이 합니다.

```console
$ usbip attach -r host.docker.internal -d 0-0-0
```

#### 장치 연결 확인하기

에뮬레이션된 키보드를 연결한 후 `/dev/input` 디렉터리에서 장치 노드를 확인합니다.

```console
$ ls /dev/input/
```

출력 예는 다음과 같습니다.

```console
event0  mice
```

### 5단계: 다른 컨테이너에서 장치에 접근하기

USB 장치가 계속 작동하도록 처음 컨테이너를 실행 상태로 유지하는 동안, 다른 컨테이너에서 연결된 장치에 접근할 수 있습니다. 예를 들면 다음과 같습니다.

1. 연결된 장치를 사용하여 새 컨테이너를 시작합니다.

    ```console
    $ docker run --rm -it --device "/dev/input/event0" alpine
    ```

2. 에뮬레이션된 키보드를 테스트하기 위해 `evtest`와 같은 도구를 설치합니다.

    ```console
    $ apk add evtest
    $ evtest /dev/input/event0
    ```

3. 장치와 상호 작용하고 출력을 관찰합니다.

    출력 예는 다음과 같습니다.

    ```console
    Input driver version is 1.0.1
    Input device ID: bus 0x3 vendor 0x0 product 0x0 version 0x111
    ...
    Properties:
    Testing ... (interrupt to exit)
    Event: time 1717575532.881540, type 4 (EV_MSC), code 4 (MSC_SCAN), value 7001e
    Event: time 1717575532.881540, type 1 (EV_KEY), code 2 (KEY_1), value 1
    Event: time 1717575532.881540, -------------- SYN_REPORT ------------
    ...
    ```

!!! important "Important"

    USB 장치와의 연결을 유지하려면 처음 컨테이너가 계속 실행되어야 합니다. 컨테이너를 종료하면 장치가 작동을 멈춥니다.
