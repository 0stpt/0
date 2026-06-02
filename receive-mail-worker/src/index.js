import PostalMime from 'postal-mime';

export default {
  async email(message, env, ctx) {
    try {
      const sender = message.from;
      const recipient = message.to;
      const subject = message.headers.get("subject") || "Không có tiêu đề";

      // Phân tích nội dung gốc của email
      const parser = new PostalMime();
      const parsedEmail = await parser.parse(message.raw);

      // Lấy nội dung dễ đọc (ưu tiên Text, nếu không có lấy HTML)
      const readableContent = parsedEmail.text || parsedEmail.html || "Không có nội dung văn bản";

      // Lưu vào database D1
      const { success } = await env.DB.prepare(
        "INSERT INTO emails (sender, recipient, subject, raw_content) VALUES (?, ?, ?, ?)"
      )
        .bind(sender, recipient, subject, readableContent)
        .run();

      if (!success) {
        console.error("Lỗi: Không thể lưu dữ liệu vào D1");
        message.setReject("Lỗi hệ thống lưu trữ"); 
      } else {
        console.log(`Đã lưu thành công email từ ${sender}`);
      }

    } catch (error) {
      console.error("Lỗi ngoại lệ trong quá trình xử lý:", error);
      message.setReject("Đã xảy ra lỗi không mong muốn");
    }
  }
};