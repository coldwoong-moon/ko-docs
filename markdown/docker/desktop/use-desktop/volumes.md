<!-- 원문: https://docs.docker.com/desktop/use-desktop/volumes/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# Docker Desktop의 Volumes 뷰 살펴보기

Docker Desktop의 **Volumes** 뷰에서는 [Docker 볼륨](../../engine/storage/volumes.md)을 생성, 검사, 삭제, 복제, 비우기, 내보내기, 가져오기할 수 있습니다. 볼륨 안의 파일과 폴더를 탐색하고 어떤 컨테이너가 볼륨을 사용하는지도 확인할 수 있습니다.

## 볼륨 보기

볼륨에 대한 다음 정보를 볼 수 있습니다.

- Name: 볼륨의 이름입니다.
- Status: 컨테이너가 볼륨을 사용 중인지 여부입니다.
- Created: 볼륨이 생성된 후 지난 시간입니다.
- Size: 볼륨의 크기입니다.
- Scheduled exports: 예약된 내보내기가 활성 상태인지 여부입니다.

기본적으로 **Volumes** 뷰에는 모든 볼륨의 목록이 표시됩니다.

다음과 같이 볼륨을 필터링하고 정렬하거나 표시할 열을 수정할 수 있습니다.

- 이름으로 볼륨 필터링: **Search** 필드를 사용합니다.
- 클래식 UI에서 상태로 볼륨 필터링: 검색창 오른쪽에서
    **In use** 또는 **Unused**로 볼륨을 필터링합니다.
- 볼륨 정렬: 열 이름을 선택하여 볼륨을 정렬합니다.

**Resources** 뷰의 **Disk** 탭에서는 볼륨이 디스크를 얼마나 사용하는지, 무엇을 안전하게 회수할 수 있는지 자세히 볼 수 있습니다.

## 볼륨 생성

다음 단계에 따라 빈 볼륨을 생성합니다. 또는 아직 존재하지 않는 [볼륨으로 컨테이너를 시작](../../engine/storage/volumes.md#start-a-container-with-a-volume)하면 Docker가 볼륨을 대신 생성합니다.

볼륨을 만들려면 다음과 같이 합니다.

1. **Volumes** 뷰에서 **Create** 버튼을 선택합니다.
2. **New Volume** 모달에서 볼륨 이름을 지정한 다음
    **Create**를 선택합니다.

컨테이너에서 볼륨을 사용하려면 [볼륨 사용](../../engine/storage/volumes.md#start-a-container-with-a-volume)을 참고하세요.

## 볼륨 검사

### 볼륨 검사

특정 볼륨의 세부 정보를 살펴보려면 목록에서 볼륨을 선택합니다. 그러면 세 개의 탭이 있는 세부 정보 뷰가 열립니다.

#### Container in-use

**Container in-use** 탭에는 볼륨을 사용하는 컨테이너의 이름, 이미지 이름, 컨테이너가 사용하는 포트 번호, 대상(target)이 표시됩니다. 대상은 볼륨 안의 파일에 접근할 수 있게 해 주는 컨테이너 내부의 경로입니다.

#### Stored data

**Stored data** 탭에는 볼륨 안의 파일과 폴더, 그리고 파일 크기가 표시됩니다.

클래식 UI에서는 다음과 같습니다.

- 파일이나 폴더를 저장하려면 마우스 오른쪽 버튼으로 클릭하고 **Save as...**를 선택한 다음 다운로드할 위치를 지정합니다.
- 볼륨에서 파일이나 폴더를 삭제하려면 마우스 오른쪽 버튼으로 클릭하고 **Delete**를 선택한 다음 확인합니다.
- 텍스트 파일을 직접 편집하려면 두 번 클릭하여 내장 편집기에서 엽니다. 저장하지 않은 변경 사항은 편집기에 표시되며, 볼륨에 다시 저장할 수 있습니다.

#### Exports

**Exports** 탭에서는 볼륨을 내보내고, 과거 내보내기 로그를 보고, 예약된 내보내기를 관리할 수 있습니다. [볼륨 내보내기](#export-a-volume)를 참고하세요.

## 볼륨 복제

!!! important "Important"

    클래식 UI에서만 사용할 수 있습니다.

볼륨을 복제하면 복제한 볼륨의 모든 데이터 사본이 들어 있는 새 볼륨이 생성됩니다. 하나 이상의 실행 중인 컨테이너가 사용하는 볼륨을 복제하면, Docker가 데이터를 복제하는 동안 컨테이너가 일시적으로 중지되었다가 복제 과정이 완료되면 재시작됩니다.

볼륨을 복제하려면 다음과 같이 합니다.

1. Docker Desktop에 로그인합니다. 볼륨을 복제하려면 로그인해야 합니다.
2. **Volumes** 뷰에서 복제하려는 볼륨의 **Actions** 열에 있는
    **Clone** 아이콘을 선택합니다.
3. **Clone a volume** 모달에서 **Volume name**을 지정한 다음
    **Clone**을 선택합니다.

## 하나 이상의 볼륨 삭제

볼륨을 삭제하면 볼륨과 그 안의 모든 데이터가 삭제됩니다. 컨테이너가 볼륨을 사용 중이면 컨테이너가 중지되어 있더라도 볼륨을 삭제할 수 없습니다. 볼륨을 삭제하려면 먼저 해당 볼륨을 사용하는 모든 컨테이너를 중지하고 제거해야 합니다.

볼륨을 삭제하려면 다음과 같이 합니다.

1. **Volumes** 뷰에서 삭제하려는 볼륨의 **Actions** 열에 있는
    **Delete** 아이콘을 선택합니다.
2. **Delete volume?** 모달에서 **Delete forever**를 선택합니다.

여러 볼륨을 삭제하려면 다음과 같이 합니다.

1. **Volumes** 뷰에서 삭제하려는 모든 볼륨 옆의
    체크박스를 선택합니다.
2. **Delete**를 선택합니다.
3. **Delete volumes?** 모달에서 **Delete forever**를 선택합니다.

## 볼륨 비우기

!!! important "Important"

    클래식 UI에서만 사용할 수 있습니다.

볼륨을 비우면 볼륨의 모든 데이터가 삭제되지만 볼륨 자체는 삭제되지 않습니다. 하나 이상의 실행 중인 컨테이너가 사용하는 볼륨을 비우면, Docker가 데이터를 비우는 동안 컨테이너가 일시적으로 중지되었다가 비우기 과정이 완료되면 재시작됩니다.

볼륨을 비우려면 다음과 같이 합니다.

1. Docker Desktop에 로그인합니다. 볼륨을 비우려면 로그인해야 합니다.
2. **Volumes** 뷰에서 비우려는 볼륨을 선택합니다.
3. **Import** 옆의 **More volume actions** 아이콘을 선택한 다음 **Empty volume**을 선택합니다.
4. **Empty a volume?** 모달에서 **Empty**를 선택합니다.

## 볼륨 내보내기

!!! important "Important"

    클래식 UI에서만 사용할 수 있습니다.

볼륨의 내용을 로컬 파일, 로컬 이미지, Docker Hub의 이미지 또는 지원되는 클라우드 제공업체로 내보낼 수 있습니다. 하나 이상의 실행 중인 컨테이너가 사용하는 볼륨에서 내용을 내보내면, Docker가 내용을 내보내는 동안 컨테이너가 일시적으로 중지되었다가 내보내기 과정이 완료되면 재시작됩니다.

[지금 볼륨을 내보내거나](#export-a-volume-now) [반복 내보내기를 예약](#schedule-a-volume-export)할 수 있습니다.

### 지금 볼륨 내보내기

1. Docker Desktop에 로그인합니다. 볼륨을 내보내려면 로그인해야 합니다.
2. **Volumes** 뷰에서 내보내려는 볼륨을 선택합니다.
3. **Exports** 탭을 선택합니다.
4. **Quick export**를 선택합니다.
5. 볼륨을 **Local or Hub storage** 또는 **External cloud storage** 중
    어디로 내보낼지 선택한 다음, 선택 사항에 따라 다음 추가 세부 정보를
    지정합니다.

    === "Local or Hub storage"

        - **Local file**: 파일 이름을 지정하고 폴더를 선택합니다.
        - **Local image**: 내용을 내보낼 로컬 이미지를 선택합니다. 이미지에 있는
            기존 데이터는 모두 내보낸 내용으로 대체됩니다.
        - **New image**: 새 이미지의 이름을 지정합니다.
        - **Registry**: Docker Hub 저장소를 지정합니다.

    === "External cloud storage"

        외부 클라우드 제공업체로 내보내려면 [Docker Business 구독](https://www.docker.com/pricing?ref=Docs&refAction=DocsDesktopVolumes)이 있어야 합니다.

        클라우드 제공업체를 선택한 다음 스토리지에 업로드할 URL을 지정합니다. URL을 얻는 방법은 사용 중인 클라우드 제공업체의 다음 문서를 참고하세요.

        - Amazon Web Services: [AWS SDK를 사용하여 Amazon S3의 미리 서명된 URL 생성](https://docs.aws.amazon.com/AmazonS3/latest/userguide/example_s3_Scenario_PresignedUrl_section.html)
        - Microsoft Azure: [SAS 토큰 및 URL 생성](https://learn.microsoft.com/en-us/azure/data-explorer/kusto/api/connection-strings/generate-sas-token)
        - Google Cloud: [객체를 업로드하기 위한 서명된 URL 생성](https://cloud.google.com/storage/docs/access-control/signing-urls-with-helpers#upload-object)

6. **Save**를 선택합니다.

### 볼륨 내보내기 예약

1. Docker Desktop에 로그인합니다. 볼륨 내보내기를 예약하려면 로그인해야 하며 유료 [Docker 구독](https://www.docker.com/pricing?ref=Docs&refAction=DocsDesktopVolumes)이 있어야 합니다.
2. **Volumes** 뷰에서 내보내려는 볼륨을 선택합니다.
3. **Exports** 탭을 선택합니다.
4. **Schedule export**를 선택합니다.
5. **Recurrence**에서 내보내기 빈도를 선택한 다음, 선택 사항에 따라
    다음 추가 세부 정보를 지정합니다.

    - **Daily**: 매일 백업을 수행할 시간을 지정합니다.
    - **Weekly**: 하나 이상의 요일과 매주 백업을 수행할
        시간을 지정합니다.
    - **Monthly**: 매월 백업을 수행할 날짜와
        시간을 지정합니다.

6. 볼륨을 **Local or Hub storage** 또는 **External cloud storage** 중
    어디로 내보낼지 선택한 다음, 선택 사항에 따라 다음 추가 세부 정보를
    지정합니다.

    === "Local or Hub storage"

        - **Local file**: 파일 이름을 지정하고 폴더를 선택합니다.
        - **Local image**: 내용을 내보낼 로컬 이미지를 선택합니다. 이미지에 있는
            기존 데이터는 모두 내보낸 내용으로 대체됩니다.
        - **New image**: 새 이미지의 이름을 지정합니다.
        - **Registry**: Docker Hub 저장소를 지정합니다.

    === "External cloud storage"

        외부 클라우드 제공업체로 내보내려면 [Docker Business 구독](https://www.docker.com/pricing?ref=Docs&refAction=DocsDesktopVolumes)이 있어야 합니다.

        클라우드 제공업체를 선택한 다음 스토리지에 업로드할 URL을 지정합니다. URL을 얻는 방법은 사용 중인 클라우드 제공업체의 다음 문서를 참고하세요.

        - Amazon Web Services: [AWS SDK를 사용하여 Amazon S3의 미리 서명된 URL 생성](https://docs.aws.amazon.com/AmazonS3/latest/userguide/example_s3_Scenario_PresignedUrl_section.html)
        - Microsoft Azure: [SAS 토큰 및 URL 생성](https://learn.microsoft.com/en-us/azure/data-explorer/kusto/api/connection-strings/generate-sas-token)
        - Google Cloud: [객체를 업로드하기 위한 서명된 URL 생성](https://cloud.google.com/storage/docs/access-control/signing-urls-with-helpers#upload-object)

7. **Save**를 선택합니다.

## 볼륨 가져오기

!!! important "Important"

    클래식 UI에서만 사용할 수 있습니다.

로컬 파일, 로컬 이미지 또는 Docker Hub의 이미지를 가져올 수 있습니다. 볼륨에 있는 기존 데이터는 모두 가져온 내용으로 대체됩니다. 하나 이상의 실행 중인 컨테이너가 사용하는 볼륨으로 내용을 가져오면, Docker가 내용을 가져오는 동안 컨테이너가 일시적으로 중지되었다가 가져오기 과정이 완료되면 재시작됩니다.

볼륨을 가져오려면 다음과 같이 합니다.

1. Docker Desktop에 로그인합니다. 볼륨을 가져오려면 로그인해야 합니다.
2. 선택적으로, 내용을 가져올 새 볼륨을
    [생성](#create-a-volume)합니다.
3. 내용을 가져올 볼륨을 선택합니다.
4. **Import**를 선택합니다.
5. 내용을 어디에서 가져올지 선택한 다음, 선택 사항에 따라
    다음 추가 세부 정보를 지정합니다.

    - **Local file**: 내용이 들어 있는 파일을 선택합니다.
    - **Local image**: 내용이 들어 있는 로컬 이미지를 선택합니다.
    - **Registry**: 내용이 들어 있는 Docker Hub의 이미지를 지정합니다.

6. **Import**를 선택합니다.

## 추가 자료

- [컨테이너 데이터 유지](https://docs.docker.com/learn/content/keep-data-with-volumes-and-bind-mounts/)
- [볼륨 사용](../../engine/storage/volumes.md)
