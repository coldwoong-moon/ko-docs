<!-- 원문: https://docs.docker.com/scout/explore/exceptions/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 취약점 예외 관리하기

컨테이너 이미지에서 발견된 취약점에는 추가 맥락이 필요할 때가 있습니다. 이미지에 취약한 패키지가 포함되어 있다고 해서 그 취약점이 반드시 악용 가능한 것은 아닙니다. Docker Scout의 **예외**를 사용하면 이미지 분석에서 수용한 위험을 인정하거나 오탐을 처리할 수 있습니다.

해당되지 않는 취약점을 제외하면, 자신과 이미지의 다운스트림 사용자가 이미지의 맥락에서 취약점이 보안에 미치는 영향을 더 쉽게 이해할 수 있습니다.

Docker Scout에서 예외는 결과에 자동으로 반영됩니다. 이미지에 특정 CVE를 해당 없음으로 표시하는 예외가 있으면 그 CVE는 분석 결과에서 제외됩니다.

## 예외 생성하기

이미지의 예외를 생성하는 방법은 다음과 같습니다.

- Docker Scout Dashboard 또는 Docker Desktop의 [GUI](../how-tos/create-exceptions-gui.md)에서 예외를 생성합니다.
- [VEX](../how-tos/create-exceptions-vex.md) 문서를 생성하여 이미지에 첨부합니다.

예외를 생성할 때는 Docker Scout Dashboard나 Docker Desktop을 사용하는 것이 좋습니다. GUI는 예외를 생성하기 위한 사용하기 쉬운 인터페이스를 제공합니다. 또한 여러 이미지 또는 조직 전체에 대한 예외를 한 번에 생성할 수도 있습니다.

## 예외 보기

이미지의 예외를 보려면 적절한 권한이 있어야 합니다.

- [GUI를 사용하여](../how-tos/create-exceptions-gui.md) 생성한 예외는 Docker 조직의 구성원에게 표시됩니다. 인증되지 않은 사용자나 조직의 구성원이 아닌 사용자는 이러한 예외를 볼 수 없습니다.
- [VEX 문서를 사용하여](../how-tos/create-exceptions-vex.md) 생성한 예외는 VEX 문서가 이미지 매니페스트나 이미지의 파일 시스템에 저장되므로, 이미지를 풀할 수 있는 모든 사람에게 표시됩니다.

### Docker Scout Dashboard 또는 Docker Desktop에서 예외 보기

Docker Scout Dashboard의 Vulnerabilities 페이지에 있는 [**Exceptions** 탭](https://scout.docker.com/reports/vulnerabilities/exceptions)에는 조직의 모든 이미지에 대한 모든 예외가 나열됩니다. 여기에서 각 예외의 세부 정보, 억제되는 CVE, 예외가 적용되는 이미지, 예외의 유형과 생성 방식 등을 볼 수 있습니다.

[GUI](../how-tos/create-exceptions-gui.md)를 사용하여 생성한 예외의 경우, 작업 메뉴를 선택하여 예외를 편집하거나 제거할 수 있습니다.

특정 이미지 태그의 모든 예외를 보려면 다음과 같이 합니다.

=== "Docker Scout Dashboard"

    1. [Images 페이지](https://scout.docker.com/reports/images)로 이동합니다.
    2. 살펴볼 태그를 선택합니다.
    3. **Exceptions** 탭을 엽니다.

=== "Docker Desktop"

    1. Docker Desktop에서 **Images** 보기를 엽니다.
    2. **Hub** 탭을 엽니다.
    3. 살펴볼 태그를 선택합니다.
    4. **Exceptions** 탭을 엽니다.

### CLI에서 예외 보기

**제공 상태:** 실험적<br>
**요구 사항:** Docker Scout CLI [1.15.0](https://docs.docker.com/scout/release-notes/cli/#1150) 이상

`docker scout
cves <image>`를 실행하면 CLI에서 취약점 예외가 강조 표시됩니다. CVE가 예외로 억제된 경우 CVE ID 옆에 `SUPPRESSED` 레이블이 나타납니다. 예외에 대한 세부 정보도 표시됩니다.

!!! important "Important"

    CLI에서 예외를 보려면 예외를 생성할 때 사용한 것과 같은 Docker 조직을 사용하도록 CLI를 구성해야 합니다.

    CLI에 조직을 구성하려면 다음을 실행하세요.

    ```console
    $ docker scout configure organization <organization>
    ```

    `<organization>`을 Docker 조직의 이름으로 바꾸세요.

    `--org` 플래그를 사용하여 명령별로 조직을 설정할 수도 있습니다.

    ```console
    $ docker scout cves --org <organization> <image>
    ```

억제된 CVE를 출력에서 제외하려면 `--ignore-suppressed` 플래그를 사용하세요.

```console
$ docker scout cves --ignore-suppressed <image>
```
