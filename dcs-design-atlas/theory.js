// "Nguyên lý" là kiến thức kỹ thuật chung; "Trong thiết kế" chỉ mô tả điều đã có
// trong RDD/ED được gắn với component. Không suy ra trạng thái AWS đang chạy.
export const theory = {
  overview: {
    principle: "Một hệ thống hạ tầng được hiểu theo ba lớp: yêu cầu cần đáp ứng, thiết kế chọn để đáp ứng yêu cầu, và cấu hình cụ thể triển khai thiết kế. Một sơ đồ tổng thể chỉ cho thấy biên và quan hệ; muốn hiểu một luồng phải lần theo điểm vào, định tuyến, kiểm soát, đích xử lý và dữ liệu được lưu ở đâu.",
    project: "Ở đây RDD mô tả yêu cầu, ED mô tả thiết kế ngoài, còn các workbook tham số ghi chi tiết cho từng tài nguyên. Bắt đầu từ môi trường và account, sau đó theo luồng Network VPC → Transit Gateway → PoC VPC → tầng ứng dụng hoặc database. DR Osaka là một nhánh phục hồi của production, không phải một đường phục vụ traffic thông thường.",
    inspect: "Khi đọc overview, mở hình gốc production rồi đối chiếu từng khối với System Architecture, Network Architecture và Disaster Recovery. Các số liệu và trạng thái cần được kiểm tra lại ở đúng ô nguồn trước khi dùng cho triển khai."
  },
  system: {
    principle: "Kiến trúc hệ thống tách điểm tiếp nhận, xử lý nghiệp vụ, tích hợp và lưu trữ. Một yêu cầu từ client thường đi qua nhiều tầng, vì vậy cần phân biệt đường điều khiển (đăng nhập, gọi API) với đường dữ liệu (file, bản ghi nghiệp vụ, kết quả tính toán). Mỗi tầng có ranh giới mạng và phương thức khôi phục riêng.",
    project: "Thiết kế nhóm các chức năng PoC, Emp, Cpt, Mnu và Add trên nền mạng chung, nhưng chia DMZ, AP và DB theo vai trò. PoC tiếp nhận dữ liệu, trong khi PROSRV core ở ngoài biên PoC thực hiện xử lý tính lương. EAI là mắt xích nối hai phần, nên lỗi ở đây có thể làm gián đoạn luồng nghiệp vụ dù giao diện vẫn truy cập được.",
    inspect: "Đọc sơ đồ tổng thể từ trái sang phải, rồi mở từng component Web, EAI, database và kết nối PROSRV để xác định đích cuối của từng loại dữ liệu."
  },
  environment: {
    principle: "Environment tách vòng đời phát triển, kiểm thử và sản xuất. Account là ranh giới quản trị và quyền; Region là ranh giới địa lý; Availability Zone là miền lỗi bên trong Region. HA nhiều AZ xử lý lỗi cục bộ, còn DR khác Region xử lý sự cố lớn hơn và thường cần quy trình kích hoạt riêng.",
    project: "Các môi trường được phân vào production, staging và development account. Thiết kế đặt hệ thống chính tại Tokyo; riêng production có nhánh DR ở Osaka. Staging và các môi trường phát triển phục vụ kiểm thử nhưng không được hiểu là có cùng mức HA/DR với production nếu ED không nói rõ.",
    inspect: "So sánh bảng môi trường với bốn hình production, staging và development. Nếu tên môi trường giữa RDD và ED khác nhau, xem Gaps & Conflicts trước khi gán tài nguyên cho account."
  },
  network: {
    principle: "Một đường mạng hoàn chỉnh cần có địa chỉ nguồn/đích, route ở mỗi hop, kiểm soát cho phép traffic và đường trả về. VPC tách không gian địa chỉ; Transit Gateway nối các miền; firewall và load balancer đảm nhiệm hai chức năng khác nhau: kiểm tra chính sách và phân phối kết nối. Có route một chiều chưa đủ để một phiên hoạt động.",
    project: "Network VPC là nơi tập trung kết nối và kiểm soát, PoC VPC chứa workload. Direct Connect đưa kết nối riêng vào AWS; TGW chuyển tiếp giữa các VPC; các bảng route đưa traffic tới đúng attachment và điểm kiểm tra. Vì vậy khi một luồng lỗi, phải xác định nó dừng ở DX, TGW, firewall, load balancer hay subnet đích.",
    inspect: "Theo dõi một luồng cụ thể từ ED03 rồi đối chiếu route table, TGW association/propagation, NFW rule và security group trong ED02 hoặc parameter workbook."
  },
  vpc: {
    principle: "VPC là miền mạng logic có CIDR, subnet, route table và chính sách truy cập riêng. Subnet thuộc một Availability Zone; việc đặt tài nguyên ở hai subnet khác AZ chỉ tạo khả năng HA khi ứng dụng, đường mạng và dữ liệu cũng hỗ trợ chuyển đổi. Phân tầng DMZ, AP và DB giúp giới hạn đường đi thay vì cho mọi máy nói chuyện trực tiếp.",
    project: "Production và staging có Network VPC cùng PoC VPC; development có Network VPC và các PoC VPC cho các nhóm môi trường theo ED02. Network VPC làm điểm trung chuyển, còn subnet trong PoC VPC chứa từng lớp workload. Workbook VPC production là nơi kiểm tra tên và CIDR cụ thể.",
    inspect: "Đừng đọc CIDR tách rời: kiểm tra nó có trùng mạng on-premises không, nằm ở AZ nào, gắn route table nào và đi qua attachment nào."
  },
  subnets: {
    principle: "Subnet chia CIDR của VPC thành các vùng cấp IP và đặt tài nguyên. Public hay private được quyết định bởi route và cách tiếp cận, không chỉ bởi tên subnet. Khi thiết kế subnet cần xét địa chỉ còn trống, AZ, lớp ứng dụng, bảng route và chiều trả về của traffic.",
    project: "ED02 và workbook subnet production liệt kê các subnet theo tier, AZ và chức năng. Những subnet DMZ, AP, DB và TGW có vai trò khác nhau trong cùng một đường đi. Một IP đúng dải nhưng nằm sai subnet hoặc sai route table vẫn có thể không kết nối được.",
    inspect: "Dùng bảng subnet để xác định CIDR, AZ và tên chính xác; sau đó chuyển sang Routing & NACL để xem đường từ subnet đó tới đích."
  },
  tgw: {
    principle: "Transit Gateway là hub định tuyến cho nhiều VPC và kết nối ngoài. Attachment nối một miền mạng vào TGW; association chọn bảng route mà traffic đi vào sẽ tra cứu; propagation đưa tuyến của attachment vào bảng route; static hoặc blackhole route có thể ghi đè hay chặn đường. Đây là các thao tác khác nhau, nên một attachment tồn tại chưa có nghĩa là hai mạng thông nhau.",
    project: "Thiết kế dùng TGW để nối Network VPC, PoC VPC và đường riêng. Các bảng association, propagation và blackhole trong ED02 cùng workbook TGW production quyết định miền nào được liên lạc. Đường tới workload cần khớp cả route ở VPC nguồn, route TGW và route ở VPC đích.",
    inspect: "Với mỗi luồng, ghi rõ attachment đầu vào, bảng route được association, route tới attachment đầu ra và tuyến trả về. Kiểm tra blackhole trước khi kết luận firewall hay server đang chặn."
  },
  routing: {
    principle: "Route table chọn next hop theo địa chỉ đích; route cụ thể hơn được ưu tiên. NACL lọc ở ranh giới subnet và không theo dõi trạng thái phiên, nên phải cho phép cả chiều đi và chiều trả về. Security group gắn với tài nguyên và theo dõi trạng thái phiên. Ba lớp này giải quyết ba câu hỏi khác nhau: đi đâu, subnet cho qua không, và endpoint có nhận không.",
    project: "Thiết kế kết hợp route ở VPC với route TGW để đi qua điểm kiểm tra tập trung. Workbook route production chứa thông số cụ thể cho từng bảng; ED02 mô tả NACL và các hướng traffic. Khi đọc bảng, không nên suy từ một tuyến đơn lẻ thành kết nối hai chiều.",
    inspect: "Lần lượt kiểm tra route nguồn, TGW, route đích, NACL hai chiều và security group đích; sau đó lặp lại cho response path."
  },
  dx: {
    principle: "Direct Connect cung cấp kết nối riêng giữa mạng ngoài AWS và AWS. DX Gateway và Transit Gateway mở rộng đường đó tới nhiều VPC, nhưng không tự tạo dự phòng: HA phụ thuộc số circuit, vị trí, thiết bị, BGP và tuyến thay thế. Một đường riêng có thể vẫn là điểm lỗi đơn.",
    project: "DCS và các đối tác dùng đường riêng để trao đổi dữ liệu và bảo trì. ED03 mô tả các tuyến, còn ED06 nêu rõ một số tuyến single path nằm ngoài mục tiêu HA/RTO. Vì vậy không được áp dụng kết luận 'production Multi-AZ' cho đường kết nối ngoài mà không kiểm tra từng circuit.",
    inspect: "Đối chiếu đầu đối tác/DC, DX, DX Gateway, TGW, VPC đích và chiều quay về. Xác nhận băng thông, circuit dự phòng và trách nhiệm vận hành trong workbook DX."
  },
  dns: {
    principle: "DNS chuyển tên thành endpoint, còn resolver quyết định hỏi hệ thống DNS nào. Public và private hosted zone phục vụ các nhóm client khác nhau. Trong failover, thay bản ghi DNS không lập tức chuyển mọi phiên: cache và TTL khiến client tiếp tục dùng địa chỉ cũ một thời gian.",
    project: "Route 53 và Resolver nối phân giải tên trong AWS với phía on-premises; ED03 mô tả nhu cầu kết nối và ED06 liên hệ DNS với chuyển đổi DR. Thiết kế cần phân biệt tên cho client Internet, workload nội bộ và hệ thống qua DX.",
    inspect: "Tra tên cụ thể trong workbook Route 53, xác định zone, loại record, endpoint resolver và bên sở hữu DNS. Khi xem DR, kiểm tra cả trình tự đổi DNS lẫn TTL."
  },
  lb: {
    principle: "ALB hoạt động ở lớp HTTP và có thể chọn target theo host hoặc path. NLB hoạt động ở lớp transport, thích hợp cho TCP và các luồng cần đặc tính mạng khác. Listener nhận kết nối, target group định nghĩa đích, health check quyết định target nào được dùng; health check xanh không đảm bảo toàn bộ nghiệp vụ phía sau đã thành công.",
    project: "Thiết kế dùng ALB cho browser/API và NLB cho SFTP hoặc TCP. Một số luồng có load balancer ở Network VPC và một load balancer nội bộ phía PoC; giữa chúng còn có firewall và TGW. Port 443 hoặc 22 ở client không nhất thiết là port ở backend.",
    inspect: "Đọc listener, rule, target group, backend port và health check như một chuỗi. So với ED03 để biết chính xác protocol/port của từng hop."
  },
  nfw: {
    principle: "Network Firewall kiểm tra traffic theo rule mạng; WAF kiểm tra request HTTP ở lớp ứng dụng; security group và NACL giới hạn gần tài nguyên hoặc subnet. Muốn firewall nhìn thấy một luồng, route phải buộc cả chiều cần kiểm tra đi qua endpoint tương ứng. Với traffic có trạng thái, đường đi bất đối xứng có thể làm phiên thất bại.",
    project: "Network VPC là nơi đặt lớp kiểm soát tập trung, còn WAF gắn với public ALB. ED05 nêu chính sách an ninh; ED02 và workbook NFW production ghi đường mạng và tham số. Không thể kết luận một rule bảo vệ workload nếu route thực tế bỏ qua nó.",
    inspect: "Xác định route qua firewall endpoint, thứ tự rule, nguồn/đích, protocol/port và logging của rule. Kiểm tra thêm SG/NACL ở phía target."
  },
  endpoints: {
    principle: "VPC endpoint cho phép workload gọi một AWS service qua đường trong mạng AWS thay vì đi qua Internet gateway. Gateway endpoint gắn với route table cho service hỗ trợ như S3; interface endpoint tạo ENI và cần DNS, subnet và security group phù hợp. Endpoint policy có thể giới hạn tài nguyên được gọi nhưng không thay thế IAM của caller.",
    project: "ED02 phân biệt gateway endpoint S3 với interface endpoint cho các AWS service được chọn. Điểm cần hiểu là service nào được truy cập, từ subnet nào và theo chính sách nào; không nên coi mọi API AWS đều đi qua cùng endpoint.",
    inspect: "Kiểm tra loại endpoint, route table hoặc ENI, private DNS, SG và endpoint policy rồi đối chiếu quyền IAM của workload."
  },
  servers: {
    principle: "Một server chỉ là một mắt xích của dịch vụ: runtime, cấu hình, dữ liệu và dependency phải cùng sẵn sàng. Web nhận request, AP xử lý nghiệp vụ, EAI tích hợp dữ liệu, batch chạy tác vụ nền, database lưu trạng thái. Khả năng chuyển đổi khi lỗi phụ thuộc việc mỗi tầng có nhiều node và có cách chia sẻ trạng thái hay không.",
    project: "Các nhóm server PoC, Emp, Cpt, Mnu và Add được đặt trong PoC VPC theo vai trò. Thiết kế HA khác nhau theo nhóm; vì vậy không thể mặc định mọi server đều có standby. ED02 là nguồn để đối chiếu số lượng, vị trí và middleware của từng nhóm.",
    inspect: "Với một dịch vụ, lần từ load balancer tới server xử lý, middleware, database và job nền. Xác định server nào thật sự nằm trong failover path."
  },
  middleware: {
    principle: "Middleware nằm giữa hệ điều hành và logic nghiệp vụ: web server nhận/gửi HTTP, application server chạy ứng dụng, công cụ EAI biến đổi/trao đổi dữ liệu, cluster software phát hiện lỗi và chuyển vai trò. Cùng một máy có thể chạy nhiều lớp, nhưng quy trình restart và giám sát của mỗi lớp khác nhau.",
    project: "ED02 liệt kê Apache, JBoss, Db2, CLUSTERPRO X, DataSpider, HULFT và công cụ vận hành theo từng server. Mối liên hệ giữa phần mềm và server quan trọng hơn chỉ biết tên sản phẩm: ví dụ EAI là dependency của luồng PoC ↔ PROSRV.",
    inspect: "Đối chiếu inventory server với middleware, version và vai trò; xác định process, port, log và thứ tự khởi động nếu tài liệu có ghi."
  },
  database: {
    principle: "Database lưu trạng thái nên yêu cầu HA/DR phải xem cả dữ liệu và cách ứng dụng kết nối. Replica hoặc standby giúp giảm thời gian gián đoạn nhưng không tự thay thế backup; dữ liệu lỗi logic có thể được sao chép sang replica. RPO là mức mất dữ liệu chấp nhận được, RTO là thời gian khôi phục mục tiêu.",
    project: "Thiết kế dùng Db2 cho PoC và Aurora/PostgreSQL cho một số thành phần portal. Hai engine có cơ chế chuyển đổi khác nhau, nên cần đọc riêng Db2 & CLUSTERPRO X và Aurora & PostgreSQL. ED06 là nguồn để hiểu giới hạn DR của từng nhóm.",
    inspect: "Ghi rõ writer, reader/standby, endpoint ứng dụng, kiểu sao chép, backup/log, cách failover và cách quay về sau sự cố."
  },
  db2: {
    principle: "Active/Standby chỉ có một node ghi dữ liệu tại một thời điểm. Cluster software giám sát và chuyển vai trò, còn cơ chế chia sẻ hoặc sao chép storage giữ dữ liệu cho node nhận vai trò. Phải tách failover trong Region khỏi DR khác Region: chúng có trigger, dữ liệu và thao tác phục hồi khác nhau.",
    project: "Production Db2 được thiết kế cụm Active/Standby tại Tokyo; ED02/ED06 nêu shared EBS Multi-Attach trong một AZ, mirror sang AZ khác và node DR Osaka ngoài cluster. Vì vậy node Osaka không được hiểu là một thành viên tự động của cùng cụm. Phục hồi DR dựa vào backup và log theo thiết kế.",
    inspect: "Đọc sơ đồ cluster và storage cùng nhau: node nào giữ virtual IP hoặc endpoint, storage nào được chia sẻ, mirror theo hướng nào, và bước nào cần thao tác thủ công khi sang Osaka."
  },
  aurora: {
    principle: "Aurora cluster tách writer khỏi reader và cung cấp cluster endpoint để ứng dụng tìm writer hiện tại. Khi failover, reader đủ điều kiện có thể được nâng lên làm writer; kết nối cũ phải được ứng dụng thử lại. Số reader và cấu hình failover khác nhau theo môi trường, nên 'dùng Aurora' không đồng nghĩa mọi môi trường có HA như nhau.",
    project: "ED02 mô tả cluster endpoint cho writer và các cấu hình reader/failover theo môi trường. Thiết kế này phục vụ các thành phần ứng dụng dùng Aurora/PostgreSQL, khác với cơ chế Db2 dùng CLUSTERPRO X.",
    inspect: "Xác định cluster, writer, reader, endpoint mà ứng dụng dùng, backup và cách phục hồi. Kiểm tra bảng từng môi trường trước khi nói về khả năng failover."
  },
  security: {
    principle: "Bảo mật hạ tầng là nhiều lớp kiểm soát: định danh và quyền, phân đoạn mạng, lọc traffic, mã hóa dữ liệu, vá lỗ hổng và log kiểm toán. Mỗi lớp giảm một kiểu rủi ro; một lớp không thay cho lớp khác. Đánh giá một luồng cần xem cả quyền của người/ứng dụng lẫn đường mạng mà yêu cầu đi qua.",
    project: "RDD05 đặt yêu cầu bảo mật; ED05 phân rã thành IAM, WAF/NFW/SG/NACL, KMS/TLS, quản lý lỗ hổng và audit. Các điểm kiểm soát được gắn ở account, network và workload. Bảng thiết kế là tuyên bố cấu hình cần có, chưa tự chứng minh rằng tất cả đã bật trong AWS.",
    inspect: "Chọn một luồng hoặc vai trò quản trị, rồi lần theo xác thực, quyền, route, firewall, mã hóa và log bằng chứng."
  },
  iam: {
    principle: "IAM đánh giá một request dựa trên principal, action, resource và điều kiện; chỉ khi các chính sách liên quan cho phép và không có explicit deny thì request mới được thực hiện. MFA tăng độ tin cậy của đăng nhập; source IP condition giới hạn nơi truy cập. Cấp quyền nên bám vai trò và account để tránh quyền lan sang môi trường khác.",
    project: "ED05 ghi IAM user/group/policy theo account cùng phạm vi MFA và giới hạn source IP. Vì production, staging và development tách account, quyền ở một account không tự có ở account khác. Cần đọc chính sách cụ thể trước khi kết luận ai có quyền thay đổi tài nguyên.",
    inspect: "Tìm principal, policy gắn vào, action/resource, condition và cách quản lý credential; đối chiếu luồng vận hành tương ứng."
  },
  kms: {
    principle: "Mã hóa at rest bảo vệ dữ liệu trên storage; TLS bảo vệ dữ liệu khi truyền. KMS quản lý key và chính sách sử dụng key, nhưng quyền truy cập dữ liệu và quyền dùng key là hai kiểm tra riêng. Khi khôi phục hoặc sao chép sang Region khác, thiết kế key phải tương thích với đích phục hồi.",
    project: "RDD05/ED05 nêu yêu cầu mã hóa lưu trữ và traffic. Những tài nguyên dùng key khác nhau có thể có quyền và vòng đời key khác nhau, nên cần đối chiếu theo từng thành phần thay vì chỉ ghi 'có KMS'.",
    inspect: "Kiểm tra tài nguyên nào mã hóa, key nào quản lý, ai được decrypt, TLS kết thúc ở đâu và DR có cần key tại Osaka không."
  },
  operations: {
    principle: "Vận hành kết nối tín hiệu, cảnh báo, người chịu trách nhiệm và thao tác khôi phục. Metric cho biết tình trạng định lượng, log cho biết sự kiện, trace/flow log hỗ trợ lần đường đi; không loại nào một mình giải thích đầy đủ sự cố. Một cảnh báo chỉ hữu ích khi có ngưỡng, người nhận và runbook rõ ràng.",
    project: "Thiết kế phối hợp CloudWatch, Zabbix, log AWS và quy trình vận hành. RDD07 đặt yêu cầu, Operations Design liệt kê kiểm tra và thông báo. Các trạng thái `Pending` trong workbook không nên đọc thành giám sát đã hoàn tất.",
    inspect: "Với mỗi service quan trọng, tìm metric, log, ngưỡng cảnh báo, kênh gửi, người xử lý và bước xác nhận phục hồi."
  },
  monitoring: {
    principle: "Giám sát cần bao phủ cả sức khỏe nền tảng lẫn khả năng phục vụ nghiệp vụ. CPU/memory/disk là tín hiệu tài nguyên; process và port là tín hiệu runtime; health check và giao dịch thử phản ánh đường phục vụ. Ngưỡng cảnh báo phải có thời gian đánh giá để tránh nhiễu từ spike ngắn.",
    project: "RDD07 yêu cầu kiểm tra sống/chết, tài nguyên, process, log và AWS events; Operations Design mô tả metric và ngưỡng theo server. Khi có cảnh báo, cần biết nó chỉ báo một node hay toàn dịch vụ, vì load balancer có thể đã loại node lỗi mà người dùng chưa thấy gián đoạn.",
    inspect: "Đối chiếu tên metric, threshold, evaluation period, mức cảnh báo và người nhận trong sheet monitoring. Kiểm tra cả cảnh báo mất dữ liệu giám sát."
  },
  logging: {
    principle: "Log ứng dụng ghi hành vi nghiệp vụ, VPC Flow Logs ghi metadata kết nối, CloudTrail ghi API control plane, và log firewall ghi quyết định lọc. Chúng trả lời các câu hỏi khác nhau. Muốn điều tra một sự cố, cần timestamp thống nhất, retention đủ dài và quyền đọc log tương ứng.",
    project: "Thiết kế nhắc đến CloudWatch Logs, S3, Flow Logs, CloudTrail và log bảo mật. Một lần kết nối thất bại có thể cần ghép log LB, NFW, flow log và log server. Không nên dùng một dòng Flow Log để kết luận ứng dụng đã xử lý thành công.",
    inspect: "Xác định nguồn log, nơi lưu, retention, mã hóa, quyền truy cập và correlation key nếu tài liệu có."
  },
  backup: {
    principle: "Backup tạo điểm khôi phục dữ liệu; replication tạo bản sao để giảm độ trễ khôi phục. Chúng bổ sung nhau: bản sao có thể mang theo xóa nhầm hoặc hỏng logic, còn backup cần kiểm tra restore mới chứng minh dùng được. Phục hồi phụ thuộc thứ tự dựng hạ tầng, đưa dữ liệu về và mở lại dịch vụ.",
    project: "ED06 kết hợp AMI/EBS, backup database, log và S3 replication; từng workload có quy trình restore khác nhau. Với Db2, backup/log còn liên quan đến DR Osaka. RTO/RPO phải đọc theo thành phần, không suy từ một cơ chế sao chép chung.",
    inspect: "Tìm lịch backup, retention, đích, mã hóa, quyền restore, bước kiểm tra tính toàn vẹn và thời gian thử khôi phục gần nhất nếu được ghi."
  },
  ha: {
    principle: "HA trong một Region giảm gián đoạn khi node hoặc AZ lỗi. Cần có phát hiện lỗi, đích thay thế, cách chuyển traffic và dữ liệu nhất quán. Load balancer chỉ chuyển request; nếu database hoặc đường đối tác là single path, dịch vụ đầu cuối vẫn có thể dừng. Failover tự động và thủ công phải được ghi riêng.",
    project: "Production dùng nhiều AZ cho các nhóm yêu cầu HA; ED06 nêu LB health check, Db2 CLUSTERPRO và Aurora failover. Một số server và tuyến ngoài vẫn single node hoặc single circuit, nên phạm vi HA không bao trùm mọi dependency.",
    inspect: "Vẽ chuỗi phụ thuộc của một giao dịch và đánh dấu từng điểm có/không có standby; kiểm tra trigger, thời gian chuyển và thao tác quay về."
  },
  dr: {
    principle: "DR xử lý mất cả Region hoặc hạ tầng chính, khác với HA nhiều AZ. Pilot light giữ một phần nền tảng/dữ liệu ở Region dự phòng rồi dựng thêm năng lực khi kích hoạt. RPO phụ thuộc điểm sao chép cuối; RTO gồm phát hiện, quyết định, dựng tài nguyên, restore, đổi endpoint và kiểm thử nghiệp vụ.",
    project: "Production có pilot light tại Osaka, với backup/log được sao chép. ED06 mô tả nhiều bước dựng và phục hồi thủ công; non-production không có regional DR. Vì vậy một sơ đồ có Osaka chưa chứng minh chuyển đổi tự động hay đạt RTO nếu chưa diễn tập.",
    inspect: "Lần thứ tự tuyên bố thảm họa → kích hoạt Osaka → phục hồi dữ liệu → đổi DNS/endpoint → kiểm thử → failback. Tìm rõ chủ thể ra quyết định và thông số RTO/RPO theo từng service."
  },
  external: {
    principle: "Tích hợp ngoài hệ thống có nhiều kiểu: người dùng qua Internet, SaaS qua egress, đối tác qua tuyến riêng, và core backend qua đường nội bộ. Mỗi kiểu cần hợp đồng giao tiếp gồm chủ thể, endpoint, chiều kết nối, protocol/port, dữ liệu trao đổi, xác thực và cách xử lý lỗi.",
    project: "ED03 mô tả browser, SaaS/ASP, DCS, PROSRV backend, đối tác và đường bảo trì. Không nên gom chúng thành một 'external flow': có luồng đi qua public ingress và có luồng chỉ dùng DX/TGW. Một số luồng file còn phụ thuộc EAI và lịch batch.",
    inspect: "Chọn từng hệ thống ngoài và lập đường từ nguồn tới đích, port ở từng hop, chủ thể quản lý tuyến, điều kiện HA và cách retry khi đối tác không sẵn sàng."
  },
  internet: {
    principle: "Ingress là traffic từ ngoài vào endpoint của hệ thống; egress là traffic hệ thống chủ động gọi ra ngoài. Hai chiều dùng các kiểm soát và địa chỉ nguồn khác nhau. HTTPS bảo vệ nội dung trên đường truyền nhưng không thay cho xác thực ứng dụng; SFTP dùng SSH và khóa công khai.",
    project: "Thiết kế đưa browser HTTPS và customer SFTP vào các public endpoint; kết nối SaaS đi ra qua Network VPC. ED03 là nguồn port và endpoint cụ thể. Với egress, cần chú ý IP nguồn mà SaaS/đối tác cho phép, không chỉ DNS đích.",
    inspect: "Đối chiếu từng luồng với ED03: ai khởi tạo kết nối, đi qua LB/firewall/NAT nào, port nào và phản hồi quay lại theo đường nào."
  },
  web: {
    principle: "Một request web đi từ DNS tới endpoint HTTPS, qua listener/rule của load balancer, tới target và các dịch vụ xác thực hoặc API phụ thuộc. HTTP status ở LB không chứng minh đăng nhập hay nghiệp vụ thành công. Khi TLS kết thúc ở một hop, hop sau cần được xem riêng về protocol và bảo mật.",
    project: "ED03 mô tả browser dùng HTTPS/TCP 443 cho REST và SSO; ALB định tuyến theo context root. Luồng tiếp tục qua NFW, TGW, load balancer phía PoC rồi tới portal/workflow trên port backend được ghi trong ED03. SSO là dependency của đường đăng nhập.",
    inspect: "Theo một URL cụ thể: DNS → ALB listener/rule → NFW/TGW → internal LB → server → SSO. Ghi port và health check ở từng bước."
  },
  sftp: {
    principle: "SFTP là giao thức truyền file trên SSH. NLB chuyển kết nối TCP, nhưng xác thực khóa công khai và quyền với thư mục là trách nhiệm của SFTP server. Khả năng nhận file còn phụ thuộc storage, job xử lý sau khi nhận và đường trả kết quả.",
    project: "Luồng production vào qua Internet-facing NLB, Network Firewall, TGW và internal NLB trước khi tới nhóm SFTP server. ED03 nêu giới hạn source IP và SSH public key. Vì thế một kết nối TCP thành công chưa chứng minh file đã được tiếp nhận và xử lý đúng.",
    inspect: "Đối chiếu source IP allowlist, TCP/22, target SFTP, key, thư mục nhận, log chuyển file và bước xử lý downstream."
  },
  "private-links": {
    principle: "Đường riêng giảm phụ thuộc Internet công khai nhưng vẫn cần định tuyến, firewall, DNS, xác thực và kế hoạch dự phòng. Với nhiều đối tác, mỗi tuyến có thể có bandwidth, circuit, protocol và trách nhiệm vận hành khác nhau. Cần xét cả đường phục vụ và đường bảo trì để tránh quyền truy cập rộng quá mức.",
    project: "ED03 liệt kê D-Coret, PROSRV backend, HR-One, MUMSS và maintenance qua DC/DX/TGW. Những đường này không cùng đường public browser. Một số tuyến production là single path theo tài liệu, nên lỗi circuit có thể ảnh hưởng tích hợp dù PoC trong AWS vẫn khỏe.",
    inspect: "Lập bảng theo đối tác: điểm đầu/cuối, circuit, DX/TGW attachment, CIDR, protocol/port, owner và phương án khi tuyến lỗi."
  },
  prosrv: {
    principle: "Tích hợp với core system là một chuỗi nghiệp vụ, không chỉ một kết nối mạng. Cần xác định dữ liệu đầu vào, bước chuyển đổi, nơi lưu tạm, cách gửi, phản hồi, xử lý lỗi và cơ chế gửi lại. Nếu là batch/file, độ trễ và tính nhất quán phụ thuộc lịch chạy và khả năng đối soát.",
    project: "PoC nhận dữ liệu đầu vào; DataSpider trên EAI và FTP server tạo đường trao đổi với PROSRV core để xử lý tính lương và trả kết quả. Vì core nằm ngoài biên PoC, cần xem cả đường network và hợp đồng dữ liệu giữa hai hệ thống.",
    inspect: "Theo một bộ dữ liệu từ tiếp nhận tới kết quả: nguồn, EAI transform, FTP transfer, PROSRV processing, return path, log và bước retry/đối soát nếu ED ghi."
  },
  partner: {
    principle: "Tuyến đối tác thường là dependency ngoài quyền kiểm soát của đội ứng dụng. Một shared circuit có thể tạo điểm lỗi chung cho nhiều luồng dù mỗi API/file có endpoint riêng. Đánh giá tính sẵn sàng cần nhìn cả đường truyền, đối tác, giao thức, giờ xử lý và cơ chế gửi lại.",
    project: "Production kết nối MUMSS và HR-One qua đường riêng tập trung tại Chiba; staging chỉ dùng HR-One. ED03 mô tả production dùng chung tuyến và không có backup circuit. Các luồng My Number, SFTP và Web API vì vậy cần được đánh giá trên cùng dependency mạng.",
    inspect: "Xem băng thông, circuit, ứng dụng dùng chung, thời điểm truyền, xác thực và phương án xử lý nếu phía đối tác hoặc tuyến riêng gián đoạn."
  },
  cicd: {
    principle: "IaC biến cấu hình hạ tầng thành mã có thể review và chạy lặp lại. Pipeline nên tách kiểm tra, lập kế hoạch thay đổi, phê duyệt và áp dụng; state lưu tình trạng tài nguyên để tính diff. Ứng dụng và hạ tầng có vòng đời triển khai khác nhau, nên thứ tự release và rollback cần rõ.",
    project: "ED07 mô tả pipeline cho PoC, Add-on và IaC; Terraform quản lý phần hạ tầng. Nhiều môi trường/account khiến credential, state và quyền apply phải tách theo đích. Tài liệu thiết kế pipeline không tự xác nhận mọi job hiện vẫn chạy như vậy.",
    inspect: "Theo một thay đổi từ commit → review → plan/build → approval → deploy → xác nhận. Kiểm tra state, artifact, quyền runner và thủ tục rollback ở ED07."
  },
  performance: {
    principle: "Hiệu năng phải có điều kiện đo: điểm bắt đầu/kết thúc, số người dùng đồng thời, kích thước dữ liệu, tải nền và percentile hoặc ngưỡng kết quả. Thời gian đáp ứng đo từ server khác với thời gian người dùng thấy qua mạng. Scale chỉ hiệu quả nếu bottleneck nằm ở tầng có thể mở rộng.",
    project: "RDD04/ED04 đặt mục tiêu response, throughput và concurrent users theo dịch vụ. ED04 có mốc 3,0 giây cho các dịch vụ chính và 5,0 giây cho PoC Add-on theo điều kiện đo được ghi; đây là mục tiêu thiết kế/kiểm thử, chưa phải số đo production.",
    inspect: "Đọc cùng metric, điều kiện tải và điểm đo; xác định tier giới hạn (LB, AP, DB, EAI hoặc DX) trước khi đề xuất tăng instance."
  },
  migration: {
    principle: "Rehost chuyển workload với thay đổi ứng dụng ít nhất; replatform thay một số thành phần nền bằng dịch vụ khác. Blue/Green giữ hai môi trường để diễn tập và chuyển traffic có kiểm soát. Cutover không chỉ là đổi DNS: dữ liệu, job đang chạy, kết nối ngoài và phương án quay lại cũng phải đồng bộ.",
    project: "RDD08 nêu rehost là chiến lược chính, một số phần replatform; các môi trường được xây và kiểm thử theo thứ tự trước production. Blue/Green và DNS switching là cơ chế cutover được ghi. Hai bản RDD08 chưa được xác nhận là cùng phiên bản nên cần xem Gaps & Conflicts khi dùng chi tiết.",
    inspect: "Lần checklist trước, trong và sau cutover: đồng bộ dữ liệu, rehearsal, freeze, đổi DNS, smoke test, quyết định Go/No-Go và điểm rollback."
  },
  testing: {
    principle: "Kiểm thử hạ tầng cần chứng minh từng yêu cầu bằng một phép kiểm tra có điều kiện và kết quả kỳ vọng. Unit test kiểm tra cấu phần; integration test kiểm tra đường đi; system/UAT kiểm tra nghiệp vụ; DR/migration rehearsal kiểm tra quy trình nhiều bước. Một cấu hình đúng trên giấy không thay cho bằng chứng chạy thử.",
    project: "RDD09 chia kiểm thử thành đơn vị, tích hợp nội bộ AWS, kết nối ngoài, system/UAT và rehearsal migration. Mỗi lớp có thể thất bại độc lập: ví dụ route đúng nhưng SSO hoặc batch vẫn lỗi. Bản đồ RDD ↔ ED giúp gắn test case về đúng yêu cầu và component.",
    inspect: "Với mỗi yêu cầu, tìm test case, dữ liệu thử, môi trường, expected result, evidence và người chấp nhận; đánh dấu phần chưa kiểm chứng thay vì coi là đạt."
  },
  trace: {
    principle: "Traceability giữ đường liên kết từ lý do tồn tại của một yêu cầu tới cấu hình giải quyết nó. Chiều xuôi trả lời 'yêu cầu này được thiết kế ở đâu'; chiều ngược trả lời 'tại sao tài nguyên này có mặt'. Một liên kết chỉ đủ tin cậy khi dẫn tới đúng tài liệu, sheet và vị trí, không chỉ tới tên workbook.",
    project: "Atlas gắn từng component với khoảng ô RDD, ED và workbook tham số. Các liên kết này hỗ trợ điều tra và onboarding; chúng không có nghĩa mọi ô trong khoảng đều mô tả riêng component đó. Khi hai phiên bản tài liệu mâu thuẫn, không tự chọn một bản làm chuẩn.",
    inspect: "Đi từ requirement → RDD → ED → parameter → component, rồi thử đi ngược từ component về yêu cầu. Ghi nhận mắt xích thiếu hoặc chưa được phê duyệt."
  },
  issues: {
    principle: "Một knowledge base đáng tin cậy phải thể hiện mức độ chắc chắn. 'Thiếu tài liệu', 'hai bản khác nhau' và 'thiết kế chưa xác nhận triển khai' là ba trạng thái khác nhau, cần người phụ trách xác minh theo cách khác nhau. Gắn cờ giúp kỹ sư mới không biến giả định thành cấu hình thật.",
    project: "Atlas giữ riêng ED02_copy và RDD08_alt, đồng thời đánh dấu các mâu thuẫn về VPC, tên môi trường, số liệu và trạng thái Pending/TBD. Những điểm này cần được chốt bằng phiên bản tài liệu hoặc bằng chứng triển khai, không giải quyết bằng cách ẩn một bản khỏi giao diện.",
    inspect: "Với mỗi gap, ghi người xác nhận, bản tài liệu chuẩn, quyết định và ngày hiệu lực; sau đó cập nhật mapping và test liên quan."
  }
};
