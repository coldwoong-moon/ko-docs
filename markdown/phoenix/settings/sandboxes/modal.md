<!-- 원문: https://arize.com/docs/phoenix/settings/sandboxes/modal | Arize Phoenix 23.3.0 | 라이선스: Elastic License 2.0 | 번역 상태: 완료 -->

# Modal

Modal의 서버리스 컨테이너 플랫폼에서 코드 평가자를 실행합니다.

![Modal](../../../../phoenix/img/assets_svgs_modal.svg)

[**Modal**](https://modal.com/)은 자체 클라우드의 새 서버리스 컨테이너에서 각 Python 평가를 실행합니다. 콜드 스타트는 보통 1초 미만이며 타임아웃을 넉넉하게 설정할 수 있습니다.

## 설정

1. Modal 계정이 아직 없다면 [modal.com](https://modal.com/)에서 **계정을 만듭니다**.
2. Modal 대시보드에서 **토큰 쌍을 만듭니다**. Modal은 토큰 ID와 토큰 비밀 두 값으로 인증하며, 쌍을 만들 때 둘 다 제공합니다.
3. **자격 증명을 Phoenix에 추가합니다.** [Settings → Sandboxes](../sandboxes.md)를 열고, **Modal** 행을 찾아 톱니바퀴 아이콘을 클릭한 다음, 값을 `MODAL_TOKEN_ID`와 `MODAL_TOKEN_SECRET`으로 붙여 넣습니다. 대신 Phoenix 서버의 환경 변수로 설정할 수도 있습니다.
4. **설정을 만듭니다.** **Sandbox Configurations**에서 **New Sandbox**를 클릭하고, **Modal**을 선택하고, 타임아웃과 환경 변수나 의존성을 설정한 다음 저장합니다.

## 다음 단계

- [코드 평가자](../../evaluation/server-evals/code-evaluators.md): 이 샌드박스에서 실행되는 코드 평가자를 만듭니다.
- [샌드박스](../sandboxes.md): 샌드박스 제공자와 코드 평가자가 사용하는 설정입니다.
