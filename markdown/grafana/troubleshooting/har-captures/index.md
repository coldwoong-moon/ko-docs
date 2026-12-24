<!-- 원문: https://grafana.com/docs/grafana/latest/troubleshooting/har-captures/ | Grafana 13.4.1 | 라이선스: AGPL-3.0 | 번역 상태: 완료 -->

# HAR 캡처로 문제 해결하기

지원팀은 브라우저가 생성한 네트워크 요청에 대한 정보를 HAR 파일 형태로 요청할 수 있습니다.

중요: HAR 파일에는 쿠키, 세션 데이터, 개인 정보, 그리고 때로는 문제 해결 중에 입력한 자격 증명이나 토큰을 포함한 민감한 정보가 들어 있을 수 있습니다. HAR 파일을 공유하기 전에 반드시 내용을 검토하거나 민감한 정보를 제거하세요. 그런 다음 수정된 HAR 파일을 Grafana 지원 티켓에 첨부할 수 있습니다.

HAR 캡처를 생성하려면 사용하는 브라우저에 해당하는 단계를 따르세요.

## Chrome

1. Chrome 브라우저에서 문제가 발생하는 페이지로 이동합니다.
1. 메뉴 아이콘을 클릭하고 **More Tools** > **Developer Tools**로 이동합니다.
1. 열리는 서랍에서 **Network** 탭을 클릭합니다.
1. 서랍의 왼쪽 위 모서리에서 둥근 Record 버튼이 빨간색인지 확인합니다. 회색이면 버튼을 클릭하여 기록을 시작합니다.
1. **Preserve log** 옵션 상자가 아직 선택되어 있지 않으면 선택합니다.
1. 회색 사선 원 버튼을 클릭하여 패널에서 기존 요청을 지웁니다.
1. 네트워크 요청을 기록하는 동안 문제를 재현합니다.
1. 다운로드 버튼을 클릭하여 HAR 파일을 다운로드합니다.
    <img width="1293" height="239" alt="image" src="https://github.com/user-attachments/assets/2ddd5bd4-d207-4c59-8143-f10009e0cb5d" />
1. 조사를 위해 HAR 파일을 Grafana 지원 티켓에 업로드합니다.

## Firefox

1. Firefox 브라우저에서 문제가 발생하는 페이지로 이동합니다.
1. 메뉴 아이콘을 클릭하고 **More Tools** > **Web Developer Tools**로 이동합니다.
1. 열리는 서랍에서 **Network** 탭을 클릭합니다.
1. 서랍의 왼쪽 위 모서리에서 휴지통 아이콘을 클릭하여 기록에서 기존 요청을 지웁니다.
1. 네트워크 요청을 기록하는 동안 문제를 재현합니다.
1. HAR 파일을 저장하려면 패널의 오른쪽 위 모서리에 있는 톱니바퀴 아이콘을 클릭하고 **Save All As HAR**를 선택합니다.
    <img width="1837" height="196" alt="image" src="https://github.com/user-attachments/assets/785be5e4-10a2-4d16-838a-2b7bb97c8453" />
1. 조사를 위해 HAR 파일을 Grafana 지원 티켓에 업로드합니다.

## Safari

1. Safari 브라우저에서 문제가 발생하는 페이지로 이동합니다.
1. **Develop** 메뉴 옵션을 열고 **Show Web Inspector**를 선택합니다.

    !!! note

        **Develop** 옵션이 나타나려면 **Show features for web developers** 옵션이 활성화되어 있어야 합니다. 자세한 내용은 [Mac의 Safari에서 Develop 메뉴의 개발자 도구 사용하기](https://support.apple.com/en-ie/guide/safari/sfri20948/mac)를 참고하세요.

1. 나타나는 패널에서 **Network** 탭을 클릭합니다.
1. 패널의 오른쪽 위 모서리에서 휴지통 아이콘을 클릭하여 기록에서 기존 요청을 지웁니다.
1. 네트워크 요청을 기록하는 동안 문제를 재현합니다.
1. **Export** 버튼을 클릭하여 HAR 파일을 저장합니다.
    <img width="1915" height="219" alt="image" src="https://github.com/user-attachments/assets/2bda7bbd-43bf-4ecb-b8f9-f0be92c5a480" />
1. 조사를 위해 HAR 파일을 Grafana 지원 티켓에 업로드합니다.

## Edge

1. Edge 브라우저에서 문제가 발생하는 페이지로 이동합니다.
1. ... 버튼을 클릭하고 **More Tools** > **Developer Tools**로 이동합니다.
1. 나타나는 패널에서 **Network** 탭을 클릭합니다.
1. 패널의 왼쪽 위 모서리에서 둥근 Record 버튼이 빨간색인지 확인합니다. 회색이면 버튼을 클릭하여 기록을 시작합니다.
1. **Preserve log** 옵션 상자가 선택되어 있는지 확인합니다.
1. 회색 사선 원 버튼을 클릭하여 패널에서 기존 요청을 지웁니다.
1. 네트워크 요청이 기록되는 동안 문제를 재현합니다.
1. 다운로드 버튼을 클릭하여 HAR 파일을 저장합니다.
    <img width="916" height="305" alt="image" src="https://github.com/user-attachments/assets/54dfd40d-751f-47b4-9824-bc5be1f027fa" />
1. 조사를 위해 HAR 파일을 Grafana 지원 티켓에 업로드합니다.
