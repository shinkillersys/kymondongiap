import { QimenStem } from '../qimen/constants';
import { StructureMatch } from '../qimen/types';

type Rating = 'cat' | 'binh' | 'hung';

const STRUCTURE_MAP: Record<string, { name: string; rating: Rating; summary: string }> = {
  // MẬU
  'Mậu+Mậu': { name: 'Thanh Long Phục Ngâm', rating: 'binh', summary: 'Tiền bạc, công việc đình trệ tại chỗ, tĩnh chờ thời cơ mới.' },
  'Mậu+Kỷ': { name: 'Quý Nhân Nhập Ngục', rating: 'hung', summary: 'Mất tiền, kiện tụng, bị trói buộc về tài chính hoặc thủ tục.' },
  'Mậu+Canh': { name: 'Trị Phù Phi Cung', rating: 'hung', summary: 'Đại hung, thay đổi đột ngột, dễ hao tài hoặc rời chỗ làm/chỗ ở.' },
  'Mậu+Tân': { name: 'Thanh Long Chiết Túc', rating: 'hung', summary: 'Tổn thương chân tay, hỏng việc, đầu tư dễ gặp sai sót.' },
  'Mậu+Nhâm': { name: 'Thanh Long Nhập Thiên Lao', rating: 'hung', summary: 'Âm dương giao tranh, dễ vướng rắc rối, mất mát không rõ nguyên nhân.' },
  'Mậu+Quý': { name: 'Thanh Long Hoa Cái', rating: 'binh', summary: 'Gặp cát tinh/môn thì chiêu tài, gặp hung môn thì nhiều chuyện rắc rối.' },
  'Mậu+Đinh': { name: 'Thanh Long Diệu Minh', rating: 'cat', summary: 'Gặp quý nhân nâng đỡ, cầu danh cầu tài hanh thông, có tin vui.' },
  'Mậu+Bính': { name: 'Thanh Long Phản Thủ', rating: 'cat', summary: 'Đại cát: làm gì cũng thuận lợi, vốn đẻ lời, quý nhân phù trợ.' },
  'Mậu+Ất': { name: 'Thanh Long Hòa Hội', rating: 'cat', summary: 'Hợp tác tốt đẹp, gặp cát môn thì đại lợi, hòa thuận bền lâu.' },

  // KỶ
  'Kỷ+Mậu': { name: 'Khuyển Ngộ Thanh Long', rating: 'binh', summary: 'Tâm tư ẩn giấu, nếu được cát môn thì mưu sự thành, hung môn thì uổng công.' },
  'Kỷ+Kỷ': { name: 'Địa Hộ Phùng Quỷ', rating: 'hung', summary: 'Bệnh tật kéo dài, tâm trạng u uất, suy nghĩ luẩn quẩn khó thông.' },
  'Kỷ+Canh': { name: 'Hình Cách Phản Danh', rating: 'hung', summary: 'Từ tốt hóa xấu, dễ tranh chấp hợp đồng, mưu sự nửa đường đứt gánh.' },
  'Kỷ+Tân': { name: 'Du Hồn Nhập Mộ', rating: 'hung', summary: 'Tâm trí bất an, dễ nhầm lẫn, nhà cửa dễ có âm khí hoặc đồ cũ hỏng.' },
  'Kỷ+Nhâm': { name: 'Địa Võng Cao Trương', rating: 'hung', summary: 'Kẻ tiểu nhân quấy phá, tình cảm/tiền bạc lằng nhằng khó dứt.' },
  'Kỷ+Quý': { name: 'Địa Hình Huyền Vũ', rating: 'hung', summary: 'Nam nữ dễ gặp chuyện mờ ám, bệnh tật khó chẩn, đề phòng lừa gạt.' },
  'Kỷ+Đinh': { name: 'Chu Tước Nhập Mộ', rating: 'cat', summary: 'Văn thư, giấy tờ ban đầu chậm nhưng sau sáng tỏ, giải quyết được oan ức.' },
  'Kỷ+Bính': { name: 'Hỏa Bội Địa Hộ', rating: 'hung', summary: 'Nóng nảy, nam dễ gặp thị phi, nữ dễ vướng rắc rối gia đạo.' },
  'Kỷ+Ất': { name: 'Mộ Thần Bất Minh', rating: 'hung', summary: 'Địa hộ phùng nhật tinh, âm mưu khó lộ, nên giữ kín kế hoạch.' },

  // CANH
  'Canh+Mậu': { name: 'Thiên Ất Phục Cung', rating: 'hung', summary: 'Đổi chỗ ở, đổi việc, xung đột tiền bạc và áp lực lớn.' },
  'Canh+Kỷ': { name: 'Hình Cách', rating: 'hung', summary: 'Quan tụng, cản trở nặng nề, chuyện riêng tư dễ bị phanh phui.' },
  'Canh+Canh': { name: 'Thái Bạch Đồng Cung (Chiến Cách)', rating: 'hung', summary: 'Xung đột gay gắt, nhiều kim khí/vật sắc nhọn, anh em bạn bè dễ bất hòa.' },
  'Canh+Tân': { name: 'Bạch Hổ Can Cách', rating: 'hung', summary: 'Đi xa bất lợi, xe cộ va chạm, tổn thương hoặc hỏng đồ kim loại.' },
  'Canh+Nhâm': { name: 'Tiểu Cách (Thượng Cách)', rating: 'hung', summary: 'Đi xa lạc đường, biến động bất ngờ, thông tin sai lệch.' },
  'Canh+Quý': { name: 'Đại Cách', rating: 'hung', summary: 'Hành nhân không tới, sự việc thay đổi đột ngột, dễ tan vỡ.' },
  'Canh+Đinh': { name: 'Đình Đình Chi Cách', rating: 'hung', summary: 'Tư thông, phản bội hoặc tranh chấp ngầm vì người thứ ba.' },
  'Canh+Bính': { name: 'Thái Bạch Nhập Huỳnh', rating: 'hung', summary: 'Trộm cắp, đối thủ tiến công, nóng nảy gây họa.' },
  'Canh+Ất': { name: 'Thái Bạch Phùng Tinh', rating: 'binh', summary: 'Tình cảm hoặc hợp tác bị ràng buộc, lui thì tốt hơn tiến.' },

  // TÂN
  'Tân+Mậu': { name: 'Khốn Long Bị Thương', rating: 'hung', summary: 'Quan tư phá tài, sai lầm từ quyết định trước dẫn tới thiệt hại.' },
  'Tân+Kỷ': { name: 'Nhập Ngục Tự Hình', rating: 'hung', summary: 'Tự làm tự chịu, phiền muộn giam hãm, thủ tục ách tắc.' },
  'Tân+Canh': { name: 'Bạch Hổ Xuất Lực', rating: 'hung', summary: 'Đao thương, tranh đấu kịch liệt, đồ kim loại va đập hư hại.' },
  'Tân+Tân': { name: 'Phục Ngâm Thiên Đình', rating: 'hung', summary: 'Sai lầm lặp lại, tự trách mình, giấy tờ hoặc vật nhỏ bị hỏng/mất.' },
  'Tân+Nhâm': { name: 'Hung Xà Nhập Ngục', rating: 'hung', summary: 'Hai nam tranh một nữ hoặc kiện tụng kéo dài không dứt.' },
  'Tân+Quý': { name: 'Thiên Lao Hoa Cái', rating: 'hung', summary: 'Nhật nguyệt vô quang, bị che mắt, dễ mắc bẫy hoặc sai lầm.' },
  'Tân+Đinh': { name: 'Ngục Thần Đắc Kỳ', rating: 'cat', summary: 'Gặp khó rồi có lối thoát, người bị kìm kẹp được giải vây.' },
  'Tân+Bính': { name: 'Can Hợp Bột Sư', rating: 'binh', summary: 'Bính Tân hợp hóa Thủy — việc cũ khép lại để mở cơ hội mới, cẩn thận thị phi.' },
  'Tân+Ất': { name: 'Bạch Hổ Xương Cuồng', rating: 'hung', summary: 'Gia đạo bất hòa, người đi xa khó về, dễ chia ly hoặc hỏng việc.' },

  // NHÂM
  'Nhâm+Mậu': { name: 'Tiểu Xà Hóa Long', rating: 'cat', summary: 'Nam nữ phát đạt, chuyển biến tích cực từ nhỏ thành lớn.' },
  'Nhâm+Kỷ': { name: 'Phản Ngâm Xà Hình', rating: 'hung', summary: 'Tai họa lớn, lừa lọc, bên ngoài êm ả bên trong bất ổn.' },
  'Nhâm+Canh': { name: 'Thái Bạch Cầm Xà', rating: 'hung', summary: 'Hình ngục khó phân, đúng sai lẫn lộn, công việc bị kìm kẹp.' },
  'Nhâm+Tân': { name: 'Đằng Xà Tương Triền', rating: 'hung', summary: 'Tâm trí rối bời, chuyện cũ dây dưa không dứt được.' },
  'Nhâm+Nhâm': { name: 'Xà Nhập Địa La', rating: 'hung', summary: 'Việc trong ngoài rối ren, có nước đọng/rò rỉ hoặc suy nghĩ mông lung.' },
  'Nhâm+Quý': { name: 'Ấu Nữ Dâm Gian', rating: 'hung', summary: 'Chuyện tình cảm phức tạp, gia đạo thiếu minh bạch, ẩm thấp.' },
  'Nhâm+Đinh': { name: 'Can Hợp Xà Hình', rating: 'cat', summary: 'Đinh Nhâm hợp: giấy tờ, hợp đồng kết nối thuận lợi nếu gặp cát môn.' },
  'Nhâm+Bính': { name: 'Thủy Xà Nhập Hỏa', rating: 'hung', summary: 'Quan tai hình ngục, tranh cãi nảy lửa, thủy hỏa tương xung.' },
  'Nhâm+Ất': { name: 'Tiểu Xà Đắc Thế', rating: 'cat', summary: 'Con cái hoặc kế hoạch mới thuận lợi, có người ngầm giúp.' },

  // QUÝ
  'Quý+Mậu': { name: 'Thiên Ất Hội Hợp', rating: 'cat', summary: 'Mậu Quý hợp: quý nhân giúp đỡ tiền bạc/công việc, hòa giải thành công.' },
  'Quý+Kỷ': { name: 'Hoa Cái Địa Hộ', rating: 'hung', summary: 'Ẩn khuất, u tối, bị che giấu thông tin hoặc tắc nghẽn.' },
  'Quý+Canh': { name: 'Thái Bạch Nhập Võng', rating: 'hung', summary: 'Bạo lực, tranh chấp, vật cản đột ngột trên đường đi.' },
  'Quý+Tân': { name: 'Võng Cái Thiên Lao', rating: 'hung', summary: 'Kiện tụng, sai sót, tự chuốc rắc rối.' },
  'Quý+Nhâm': { name: 'Phục Kiến Đằng Xà', rating: 'hung', summary: 'Kết hôn muộn hoặc tái hôn, hai bên thiếu tin tưởng.' },
  'Quý+Quý': { name: 'Thiên Võng Tứ Trương', rating: 'hung', summary: 'Bế tắc bốn phía, dễ mất mát, nước/đường ống có sự cố.' },
  'Quý+Đinh': { name: 'Đằng Xà Yêu Kiều', rating: 'hung', summary: 'Văn thư cháy hỏng, khẩu thiệt, thiết bị điện/đèn trục trặc.' },
  'Quý+Bính': { name: 'Hoa Cái Bột Sư', rating: 'hung', summary: 'Quý nhân hóa nghịch, nóng nảy sinh cãi vã, việc tốt thành dở.' },
  'Quý+Ất': { name: 'Hoa Cái Phùng Tinh', rating: 'binh', summary: 'Quý nhân gặp ẩn khuất — bình tĩnh chờ thời thì giữ được bình an.' },

  // ĐINH
  'Đinh+Mậu': { name: 'Thanh Long Chuyển Quang', rating: 'cat', summary: 'Đại cát: thăng tiến, nổi tiếng, giao dịch tài chính sáng sủa.' },
  'Đinh+Kỷ': { name: 'Hỏa Nhập Câu Trần', rating: 'hung', summary: 'Gian tư, lời đồn thổi, văn thư/giấy tờ vướng mắc.' },
  'Đinh+Canh': { name: 'Thiên Bức Tướng Cách', rating: 'cat', summary: 'Giấy tờ có biến động nhưng giải quyết được, người đi xa có tin về.' },
  'Đinh+Tân': { name: 'Chu Tước Nhập Ngục', rating: 'hung', summary: 'Thị phi, kiện tụng, sai sót giấy tờ nhỏ gây phiền phức.' },
  'Đinh+Nhâm': { name: 'Ngũ Thần Hỗ Hợp', rating: 'cat', summary: 'Đinh Nhâm hợp hóa Mộc: quý nhân giúp đỡ, giao dịch ký kết thành công.' },
  'Đinh+Quý': { name: 'Chu Tước Đầu Giang', rating: 'hung', summary: 'Văn thư thất lạc, khẩu thiệt thị phi, kế hoạch bị dội nước lạnh.' },
  'Đinh+Đinh': { name: 'Kỳ Nhập Thái Âm', rating: 'cat', summary: 'Văn thư, ý tưởng sáng tạo rất vượng; nếu làm việc đêm/cắt may/tinh xảo thì rất hợp.' },
  'Đinh+Bính': { name: 'Tinh Tùy Nguyệt Chuyển', rating: 'cat', summary: 'Quý nhân vượt cấp trợ giúp, danh tiếng lan xa.' },
  'Đinh+Ất': { name: 'Ngọc Nữ Sinh Tinh', rating: 'cat', summary: 'Quý nhân âm thầm nâng đỡ, tăng chức tăng lương, hỷ sự.' },

  // BÍNH
  'Bính+Mậu': { name: 'Phi Điểu Điệt Huyệt', rating: 'cat', summary: 'Đại cát: mưu sự không cần quá vất vả vẫn thu lợi lớn.' },
  'Bính+Kỷ': { name: 'Hỏa Bột Nhập Hình', rating: 'hung', summary: 'Tù nhân bị hình phạt, văn thư rối, nóng giận sinh lỗi.' },
  'Bính+Canh': { name: 'Huỳnh Nhập Thái Bạch', rating: 'hung', summary: 'Môn hộ phá bại, trộm cắp, đối thủ rút lui nhưng hao tổn.' },
  'Bính+Tân': { name: 'Mưu Sự Tựu Thành', rating: 'cat', summary: 'Bính Tân hợp: mưu tính lâu ngày có kết quả, cẩn thận điều kiện ràng buộc.' },
  'Bính+Nhâm': { name: 'Hỏa Nhập Thiên La', rating: 'hung', summary: 'Khách làm hại chủ, thị phi nóng nảy, dễ hỏng việc.' },
  'Bính+Quý': { name: 'Hoa Cái Bột Sư', rating: 'hung', summary: 'Âm nhân quấy phá, tai họa bất ngờ, danh dự bị sứt mẻ.' },
  'Bính+Đinh': { name: 'Tinh Kỳ Chu Tước', rating: 'cat', summary: 'Văn thư cát lợi, quý nhân sáng suốt, thuận lợi.' },
  'Bính+Bính': { name: 'Nguyệt Kỳ Bột Sư', rating: 'hung', summary: 'Văn thư ép buộc, quá nóng vội dễ gây hỏa hoạn hoặc xung đột.' },
  'Bính+Ất': { name: 'Nhật Nguyệt Tương Hội', rating: 'cat', summary: 'Văn thư, học hành, hợp đồng cực kỳ thuận lợi.' },

  // ẤT
  'Ất+Mậu': { name: 'Âm Hại Dương Môn', rating: 'binh', summary: 'Lợi cho việc bí mật/nội bộ, công khai dễ bị ghen tị.' },
  'Ất+Kỷ': { name: 'Nhật Kỳ Nhập Vụ', rating: 'hung', summary: 'Bị che mờ tầm nhìn, do dự thiếu quyết đoán, tránh khởi sự lớn.' },
  'Ất+Canh': { name: 'Nhật Kỳ Bị Hình', rating: 'cat', summary: 'Ất Canh hợp hóa Kim: tranh chấp vợ chồng/đối tác nhưng cuối cùng ràng buộc/hòa hợp.' },
  'Ất+Tân': { name: 'Thanh Long Đào Tẩu', rating: 'hung', summary: 'Nô bộc bỏ trốn, tiền bạc/tài sản thất thoát, tình cảm rạn nứt.' },
  'Ất+Nhâm': { name: 'Nhật Kỳ Nhập Địa', rating: 'hung', summary: 'Tôn ti đảo lộn, thị phi chốn công sở hoặc gia đình.' },
  'Ất+Quý': { name: 'Hoa Cái Phùng Tinh', rating: 'binh', summary: 'Nên ẩn nhẫn tu dưỡng, tránh lộ diện tranh giành.' },
  'Ất+Đinh': { name: 'Kỳ Nghi Tương Tá', rating: 'cat', summary: 'Văn thư, nghệ thuật, sáng tạo cực tốt; mọi việc có quý nhân hỗ trợ.' },
  'Ất+Bính': { name: 'Kỳ Nghi Thuận Toại', rating: 'cat', summary: 'Cát tinh gặp văn thư tốt, thuận lợi thăng tiến.' },
  'Ất+Ất': { name: 'Nhật Kỳ Phục Ngâm', rating: 'hung', summary: 'Trì trệ, không nên vội vàng thay đổi; chỉ hợp việc tĩnh tại.' },
};

export function getStructure(heavenStem: QimenStem, earthStem: QimenStem): StructureMatch {
  const code = `${heavenStem}+${earthStem}`;
  const found = STRUCTURE_MAP[code];
  if (found) {
    return { code, ...found };
  }
  return {
    code,
    name: `${heavenStem} gia ${earthStem}`,
    rating: 'binh',
    summary: 'Tổ hợp trung tính, cần kết hợp Tinh – Môn – Thần và Vượng Suy để luận.',
  };
}
