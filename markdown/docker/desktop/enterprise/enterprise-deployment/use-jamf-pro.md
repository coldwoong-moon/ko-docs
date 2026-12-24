<!-- 원문: https://docs.docker.com/desktop/enterprise/enterprise-deployment/use-jamf-pro/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# Jamf Pro로 배포하기

**대상:** 관리자

설치 프로그램 업로드와 배포 정책 생성을 포함하여, Jamf Pro로 Mac용 Docker Desktop을 배포하는 방법을 알아봅니다.

먼저 패키지를 업로드합니다.

1. Jamf Pro 콘솔에서 **Computers** > **Management Settings** > **Computer Management** > **Packages**로 이동합니다.
2. **New**를 선택하여 새 패키지를 추가합니다.
3. `Docker.pkg` 파일을 업로드합니다.

다음으로 배포 정책을 만듭니다.

1. **Computers** > **Policies**로 이동합니다.
2. **New**를 선택하여 새 정책을 만듭니다.
3. 정책 이름을 입력합니다(예: "Deploy Docker Desktop").
4. **Packages** 탭에서 업로드한 Docker 패키지를 추가합니다.
5. Docker를 설치할 디바이스 또는 디바이스 그룹을 대상으로 범위를 구성합니다.
6. 정책을 저장하고 배포합니다.

자세한 내용은 [Jamf Pro 공식 문서](https://learn.jamf.com/en-US/bundle/jamf-pro-documentation-current/page/Policies.html)를 참고하세요.

## 추가 자료

- 사용자에게 [로그인을 강제](../enforce-sign-in/index.md)하는 방법을 알아보세요.
