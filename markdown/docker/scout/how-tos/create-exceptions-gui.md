<!-- 원문: https://docs.docker.com/scout/how-tos/create-exceptions-gui/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# GUI를 사용하여 예외 생성하기

Docker Scout Dashboard와 Docker Desktop은 컨테이너 이미지에서 발견된 취약점에 대한 [예외](../explore/exceptions.md)를 생성할 수 있는 사용하기 쉬운 인터페이스를 제공합니다. 예외를 사용하면 이미지 분석에서 수용한 위험을 인정하거나 오탐을 처리할 수 있습니다.

## 사전 요구 사항

Docker Scout Dashboard나 Docker Desktop에서 예외를 생성하려면 이미지를 소유한 Docker 조직에 대해 **Editor** 또는 **Owner** 권한이 있는 Docker 계정이 필요합니다.

## 단계

Docker Scout Dashboard나 Docker Desktop을 사용하여 이미지의 취약점에 대한 예외를 생성하려면 다음과 같이 합니다.

=== "Docker Scout Dashboard"

    1. [Images 페이지](https://scout.docker.com/reports/images)로 이동합니다.
    2. 예외를 생성할 취약점이 포함된 이미지 태그를 선택합니다.
    3. **Image layers** 탭을 엽니다.
    4. 예외를 생성할 취약점이 포함된 레이어를 선택합니다.
    5. **Vulnerabilities** 탭에서 예외를 생성할 취약점을 찾습니다. 취약점은 패키지별로 묶여 있습니다. 예외를 생성할 취약점이 포함된 패키지를 찾은 다음 패키지를 펼칩니다.
    6. 취약점 옆에 있는 **Create exception** 버튼을 선택합니다.

    **Create exception** 버튼을 선택하면 **Create exception** 측면 패널이 열립니다. 이 패널에서 예외의 세부 정보를 입력할 수 있습니다.

    - **Exception type**: 예외의 유형입니다. 지원되는 유형은 다음뿐입니다.

        - **Accepted risk**: 보안 위험이 미미하거나, 조치 비용이 높거나, 업스트림 수정에 의존하는 등의 이유로 취약점을 해결하지 않습니다.
        - **False positive**: 특정 사용 사례나 구성에서, 또는 악용을 차단하는 조치가 마련되어 있어 취약점이 보안 위험을 일으키지 않습니다.

            **False positive**를 선택하면 취약점이 오탐인 이유에 대한 근거를 제공해야 합니다.

    - **Additional details**: 예외에 대해 제공하려는 추가 정보입니다.

    - **Scope**: 예외의 범위입니다. 범위는 다음 중 하나일 수 있습니다.

        - **Image**: 예외가 선택한 이미지에 적용됩니다.
        - **All images in repository**: 예외가 저장소의 모든 이미지에 적용됩니다.
        - **Specific repository**: 예외가 지정한 저장소의 모든 이미지에 적용됩니다.
        - **All images in my organization**: 예외가 조직의 모든 이미지에 적용됩니다.

    - **Package scope**: 예외의 범위입니다. 패키지 범위는 다음 중 하나일 수 있습니다.

        - **Selected package**: 예외가 선택한 패키지에 적용됩니다.
        - **Any packages**: 예외가 이 CVE에 취약한 모든 패키지에 적용됩니다.

    세부 정보를 입력했으면 **Create** 버튼을 선택하여 예외를 생성합니다.

    이제 예외가 생성되어 선택한 이미지의 분석 결과에 반영됩니다. 예외는 Docker Scout Dashboard의 [Vulnerabilities 페이지](https://scout.docker.com/reports/vulnerabilities/exceptions)에 있는 **Exceptions** 탭에도 나열됩니다.

=== "Docker Desktop"

    !!! important "Important"

        클래식 UI에서만 사용할 수 있습니다.

    1. Docker Desktop에서 **Images** 보기를 엽니다.
    2. **Hub** 탭을 엽니다.
    3. 예외를 생성할 취약점이 포함된 이미지 태그를 선택합니다.
    4. 예외를 생성할 취약점이 포함된 레이어를 선택합니다.
    5. **Vulnerabilities** 탭에서 예외를 생성할 취약점을 찾습니다.
    6. 취약점 옆에 있는 **Create exception** 버튼을 선택합니다.

    **Create exception** 버튼을 선택하면 **Create exception** 측면 패널이 열립니다. 이 패널에서 예외의 세부 정보를 입력할 수 있습니다.

    - **Exception type**: 예외의 유형입니다. 지원되는 유형은 다음뿐입니다.

        - **Accepted risk**: 보안 위험이 미미하거나, 조치 비용이 높거나, 업스트림 수정에 의존하는 등의 이유로 취약점을 해결하지 않습니다.
        - **False positive**: 특정 사용 사례나 구성에서, 또는 악용을 차단하는 조치가 마련되어 있어 취약점이 보안 위험을 일으키지 않습니다.

            **False positive**를 선택하면 취약점이 오탐인 이유에 대한 근거를 제공해야 합니다.

    - **Additional details**: 예외에 대해 제공하려는 추가 정보입니다.

    - **Scope**: 예외의 범위입니다. 범위는 다음 중 하나일 수 있습니다.

        - **Image**: 예외가 선택한 이미지에 적용됩니다.
        - **All images in repository**: 예외가 저장소의 모든 이미지에 적용됩니다.
        - **Specific repository**: 예외가 지정한 저장소의 모든 이미지에 적용됩니다.
        - **All images in my organization**: 예외가 조직의 모든 이미지에 적용됩니다.

    - **Package scope**: 예외의 범위입니다. 패키지 범위는 다음 중 하나일 수 있습니다.

        - **Selected package**: 예외가 선택한 패키지에 적용됩니다.
        - **Any packages**: 예외가 이 CVE에 취약한 모든 패키지에 적용됩니다.

    세부 정보를 입력했으면 **Create** 버튼을 선택하여 예외를 생성합니다.

    이제 예외가 생성되어 선택한 이미지의 분석 결과에 반영됩니다. 예외는 Docker Scout Dashboard의 [Vulnerabilities 페이지](https://scout.docker.com/reports/vulnerabilities/exceptions)에 있는 **Exceptions** 탭에도 나열됩니다.
