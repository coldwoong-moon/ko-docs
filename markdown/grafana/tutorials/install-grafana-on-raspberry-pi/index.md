<!-- 원문: https://grafana.com/docs/grafana/latest/tutorials/install-grafana-on-raspberry-pi/ | Grafana 13.4.1 | 라이선스: AGPL-3.0 | 번역 상태: 완료 -->

# Raspberry Pi에 Grafana 설치하기

## 소개

Raspberry Pi는 다양한 애플리케이션을 실행할 수 있는 작고 저렴하면서도 유능한 컴퓨터입니다. Grafana도 실행할 수 있습니다!

많은 사람이 실내 온도, 습도, 에너지 사용량 같은 것을 위해 집을 모니터링하는 방법으로 Raspberry Pi에서 Grafana를 실행하고 있습니다.

이 튜토리얼에서는 다음을 수행합니다.

- 키보드나 모니터를 연결할 필요가 없는(흔히 "헤드리스"라고 함) Raspberry Pi OS(이전에는 "Raspbian"이라고 함) 버전을 사용하여 Raspberry Pi를 설정합니다.
- Raspberry Pi에 Grafana를 설치합니다.

### 사전 요구 사항

- Raspberry Pi
- SD 카드

## Raspberry Pi 설정하기

Grafana를 설치하기 전에 먼저 Raspberry Pi를 설정해야 합니다.

이 튜토리얼에서는 Raspberry Pi를 *헤드리스*로 설정합니다. 즉, Raspberry Pi에 모니터, 키보드, 마우스를 연결할 필요가 없습니다. 모든 설정은 평소 사용하는 컴퓨터에서 수행합니다.

#### Raspberry Pi Imager 다운로드 및 설치하기

시작하기 전에 [Raspberry Pi Imager](https://www.raspberrypi.org/software/)를 다운로드하여 설치해야 합니다.

Raspberry Pi Imager를 사용하여 운영 체제 이미지를 SD 카드에 기록합니다. 이미저는 공식 Raspberry Pi 웹사이트에서 직접 다운로드하며 Ubuntu Linux, macOS, Windows에서 사용할 수 있습니다.

웹사이트의 안내에 따라 이미저를 다운로드하고 설치합니다.

#### Raspberry Pi OS 설치하기

이제 Raspberry Pi OS를 설치할 차례입니다.

1. Raspberry Pi OS를 설치하는 데 사용할 평소 컴퓨터에 SD 카드를 삽입합니다.
1. 다운로드하여 설치한 Raspberry Pi Imager를 실행합니다.
1. 운영 체제를 선택하려면 이미저에서 **Choose OS**를 클릭합니다. 사용할 수 있는 옵션 목록이 표시됩니다.
1. 목록에서 **Raspberry Pi OS (other)**를 선택한 다음 Raspberry Pi용 Debian 기반 운영 체제인 **Raspberry Pi OS Lite**를 선택합니다. 헤드리스 Raspberry Pi를 실행할 것이므로 데스크톱 종속성은 필요하지 않습니다.
1. 운영 체제 이미지를 넣을 위치를 선택하려면 이미저에서 **Choose Storage**를 클릭한 다음 컴퓨터에 이미 삽입한 SD 카드를 선택합니다.
1. 이미저의 마지막 단계는 **Write**를 클릭하는 것입니다. 그러면 이미저가 Raspberry Pi OS Lite 이미지를 SD 카드에 쓰고 올바르게 기록되었는지 확인합니다.
1. 컴퓨터에서 SD 카드를 꺼낸 다음 다시 삽입합니다.

지금 Raspberry Pi를 켤 *수도* 있지만 아직 접근할 방법이 없습니다.

1. 부트 디렉터리에 `ssh`라는 빈 파일을 만듭니다. 이렇게 하면 SSH가 활성화되어 원격으로 로그인할 수 있습니다.

    다음 단계는 Raspberry Pi를 무선 네트워크에 연결하려는 경우에만 필요합니다. 그렇지 않으면 네트워크 케이블을 사용하여 네트워크에 연결하세요.

1. **(선택 사항)** 부트 디렉터리에 `wpa_supplicant.conf`라는 파일을 만듭니다.

    ```bash
    ctrl_interface=/var/run/wpa_supplicant
    update_config=1
    country=<Insert 2 letter ISO 3166-1 country code here>

    network={
     ssid="<Name of your WiFi>"
     psk="<Password for your WiFi>"
    }
    ```

이제 필요한 모든 파일이 SD 카드에 있습니다. Raspberry Pi를 시작해 보겠습니다.

1. SD 카드를 꺼내 Raspberry Pi의 SD 카드 슬롯에 삽입합니다.
1. 전원 케이블을 연결하고 LED 표시등이 켜져 있는지 확인합니다.
1. Raspberry Pi의 IP 주소를 찾습니다. 일반적으로 WiFi 라우터의 제어판에서 주소를 찾을 수 있습니다.

#### SSH를 통해 원격으로 연결하기

1. 터미널을 열고 다음 명령을 입력합니다.

    ```bash
    ssh pi@<ip address>
    ```

1. SSH가 호스트의 신뢰성을 확인할 수 없다고 경고합니다. "yes"를 입력하여 연결을 계속합니다.
1. 비밀번호를 묻는 메시지가 표시되면 기본 비밀번호인 `raspberry`를 입력합니다.
1. 로그인한 뒤 기본 비밀번호를 변경합니다.

    ```bash
    passwd
    ```

축하합니다! 이제 벽장에 숨겨 두고 평소 사용하는 워크스테이션에서 접근할 수 있는 작은 Linux 머신이 실행되고 있습니다.

## Grafana 설치하기

이제 Raspberry Pi가 실행 중이므로 다음 단계는 Grafana를 설치하는 것입니다.

1. 패키지를 인증하는 데 사용되는 APT 키를 추가합니다.

    ```bash
    sudo mkdir -p /etc/apt/keyrings/
    wget -q -O - https://apt.grafana.com/gpg.key | gpg --dearmor | sudo tee /etc/apt/keyrings/grafana.gpg > /dev/null
    ```

1. Grafana APT 저장소를 추가합니다.

    ```bash
    echo "deb [signed-by=/etc/apt/keyrings/grafana.gpg] https://apt.grafana.com stable main" | sudo tee /etc/apt/sources.list.d/grafana.list
    ```

1. Grafana를 설치합니다.

    ```bash
    sudo apt-get update
    sudo apt-get install -y grafana
    ```

이제 Grafana가 설치되었지만 아직 실행되고 있지는 않습니다. Raspberry Pi가 재시작되더라도 Grafana가 시작되게 하려면 Grafana Systemctl 서비스를 활성화하고 시작해야 합니다.

1. Grafana 서버를 활성화합니다.

    ```bash
    sudo /bin/systemctl enable grafana-server
    ```

1. Grafana 서버를 시작합니다.

    ```bash
    sudo /bin/systemctl start grafana-server
    ```

    이제 Grafana가 머신에서 실행 중이며 로컬 네트워크의 모든 장치에서 접근할 수 있습니다.

1. 브라우저를 열고 `http://<ip address>:3000`으로 이동합니다. 여기서 IP 주소는 앞에서 Raspberry Pi에 연결할 때 사용한 주소입니다. Grafana 로그인 페이지가 나타납니다.
1. 기본 사용자 이름 `admin`과 기본 비밀번호 `admin`으로 Grafana에 로그인합니다.
1. 메시지가 표시되면 관리자 사용자의 비밀번호를 변경합니다.

축하합니다. 이제 Raspberry Pi에서 Grafana가 실행되고 있습니다. Raspberry Pi가 재시작되거나 꺼지더라도 머신에 전원이 다시 들어오면 Grafana가 시작됩니다.

## 요약

전체 설치 과정을 거치지 않고 Grafana를 사용하려면 사용자가 빠르고 쉽게 시작할 수 있도록 설계된 [Grafana Cloud](https://grafana.com/products/cloud/)를 확인해 보세요. Grafana Cloud는 취미 사용자, 테스트, 소규모 팀에 정말 유용한 영구 무료 플랜을 제공합니다.

### 더 알아보기

- [Raspberry Pi 문서](https://www.raspberrypi.org/documentation/)
