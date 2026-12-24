<!-- 원문: https://arize.com/docs/phoenix/settings/sandboxes/e2b | Arize Phoenix 23.3.0 | 라이선스: Elastic License 2.0 | 번역 상태: 완료 -->

# E2B

E2B의 호스팅 마이크로 VM 샌드박스에서 코드 평가자를 실행합니다.

![E2B](../../../../phoenix/img/assets_svgs_e2b.svg)

[**E2B**](https://e2b.dev/)는 자체 인프라의 새 마이크로 VM 안에서 각 평가를 실행합니다. 로컬 샌드박스보다 훨씬 강력한 커널 수준 격리를 제공하며, Python 패키지를 즉석에서 설치하고 설정에서 허용하면 공용 인터넷에 접근할 수도 있습니다. 그 대신 호출마다 네트워크 지연 시간이 생기고 E2B 계정을 관리해야 합니다.

## 설정

1. E2B 계정이 아직 없다면 [e2b.dev](https://e2b.dev/)에서 **계정을 만듭니다**.
2. E2B 대시보드에서 **API 키를 생성합니다**.
3. **키를 Phoenix에 추가합니다.** [Settings → Sandboxes](../sandboxes.md)를 열고, **E2B** 행을 찾아 톱니바퀴 아이콘을 클릭한 다음, 키를 `E2B_API_KEY`로 붙여 넣습니다. 대신 Phoenix 서버의 환경 변수로 설정할 수도 있습니다.
4. **설정을 만듭니다.** **Sandbox Configurations** 카드에서 **New Sandbox**를 클릭하고, **E2B**를 선택하고, 타임아웃과 평가자에 필요한 환경 변수나 의존성을 설정한 다음 저장합니다.

설정이 만들어지면 코드 평가자의 설정에서 선택할 수 있습니다.

## 다음 단계

- [코드 평가자](../../evaluation/server-evals/code-evaluators.md): 이 샌드박스에서 실행되는 코드 평가자를 만듭니다.
- [샌드박스](../sandboxes.md): 샌드박스 제공자와 코드 평가자가 사용하는 설정입니다.
