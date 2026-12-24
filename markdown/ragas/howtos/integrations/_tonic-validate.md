<!-- 원문: https://docs.ragas.io/en/stable/howtos/integrations/_tonic-validate/ | Ragas 0.4.4 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# Tonic Validate
## [Tonic Validate](https://tonic.ai/validate): Ragas 점수 시각화하기

<center><img src="https://uploads-ssl.webflow.com/62e28cf08913e81176ba2c39/65e77bcde4a7dbf5d853d319_tonic_validate_ragas_screenshot.png" alt="Tonic Validate Screenshot with list of projects and example graphs" width="600"/></center>

Validate는 Ragas가 생성한 점수를 시각화하고 시간에 따라 추적해 RAG 또는 LLM 애플리케이션의 성능을 쉽게 이해할 수 있게 해 줍니다. 이미 Ragas를 사용하고 있다면 python 프로젝트에 코드 두 줄만 추가해 쉽게 시작할 수 있습니다.

## 시작하기

먼저 [무료 validate 계정](https://validate.tonic.ai/signup)을 만드세요. 로그인한 다음 새 프로젝트를 만들어야 합니다. 프로젝트는 보통 Ragas로 평가하려는 단일 RAG 또는 LLM 애플리케이션과 연결됩니다. 프로젝트에 이름을 지정하면 프로젝트의 새 홈 페이지로 이동합니다.

Tonic Validate에 점수를 보내기 시작하려면 점수를 전송하는 데 사용하는 tonic-ragas-logger 패키지를 설치해야 합니다.

```bash
pip install tonic-ragas-logger
```

이제 기존 python 프로젝트에서 Ragas를 실행하는 곳에 아래 코드 두 줄을 추가하면 됩니다. 이 코드는 Ragas의 ```evaluate()``` 함수가 생성한 ```scores```를 받아 결과를 Tonic Validate로 전송합니다. 아래에서 참조하는 API 키와 프로젝트 ID는 모두 새로 만든 프로젝트의 홈 페이지에서 확인할 수 있습니다.

```python
validate_api = RagasValidateApi("<Validate API Key>")
validate_api.upload_results("<Project ID>", scores)
```

Validate에 점수를 보내기 시작하면 그래프가 생성되고 'Runs'가 만들어지는 것을 볼 수 있습니다. run은 ```evaluate()``` 호출 한 번에서 계산된 점수의 모음입니다. 평균 점수가 시간에 따라 어떻게 변하는지 보거나, 특정 run을 자세히 살펴 개별 질문의 성능을 확인할 수 있습니다.
<br/>
<br/>

<center><img src="https://uploads-ssl.webflow.com/62e28cf08913e81176ba2c39/65e77bcd0ce60786fccba1b0_tonic_validate_ragas_gif.gif
" width="900"/></center>


## 연락하기 👋
UI에 대한 질문이나 피드백이 있다면 저희의 자체 오픈 소스 평가 프레임워크인 [tonic-validate](https://github.com/tonicai/tonic_validate)를 유지 관리하는 저장소에 GitHub 이슈를 등록하는 것이 가장 쉬운 연락 방법입니다.
